'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { DietPlan, Patient, Food, DietMeal, DietMealFood } from '@/types/database';
import { dietPlanSchema, DietPlanFormData } from './schema';

type ActionResult<T> = { success: true; data: T } | { success: false; error: string };

// --- Actions ---

export async function createDietPlan(data: DietPlanFormData): Promise<ActionResult<DietPlan>> {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { success: false, error: 'Não autenticado' };

    // Validate
    const validation = dietPlanSchema.safeParse(data);
    if (!validation.success) {
        return { success: false, error: validation.error.issues[0].message };
    }

    // Insert
    const { data: insertedPlan, error } = await supabase
        .from('diet_plans')
        .insert({
            patient_id: data.patient_id,
            name: data.title, // Map title to name column
            goal: data.goal,
            start_date: data.start_date,
            end_date: data.end_date,
            config_macros: data.config_macros,
            special_rules: data.special_rules,
            recommendations: data.recommendations,
            is_active: true // Default to active
        })
        .select()
        .single();

    if (error) {
        console.error('Error creating plan:', error);
        return { success: false, error: 'Erro ao criar plano: ' + error.message };
    }

    revalidatePath('/diet-plans');
    return { success: true, data: insertedPlan };
}

export async function getDietPlans(): Promise<ActionResult<(DietPlan & { patients: Patient | null })[]>> {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { success: false, error: 'Não autenticado' };

    // Fetch plans with patient info
    const { data, error } = await supabase
        .from('diet_plans')
        .select('*, patients(*)')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching plans:', error);
        return { success: false, error: 'Erro ao buscar planos' };
    }

    return { success: true, data: data as (DietPlan & { patients: Patient | null })[] };
}

export async function deleteDietPlan(id: string): Promise<ActionResult<void>> {
    const supabase = await createClient();

    const { error } = await supabase
        .from('diet_plans')
        .delete()
        .eq('id', id);

    if (error) {
        return { success: false, error: 'Erro ao excluir plano' };
    }

    revalidatePath('/diet-plans');
    return { success: true, data: undefined };
}

export async function updateDietPlan(
    planId: string,
    data: {
        name?: string;
        goal?: string;
        config_macros?: { calories: number; protein: number; carbs: number; fat: number };
        special_rules?: string[];
    }
): Promise<ActionResult<DietPlan>> {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { success: false, error: 'Não autenticado' };

    const { data: updatedPlan, error } = await supabase
        .from('diet_plans')
        .update({
            ...(data.name !== undefined && { name: data.name }),
            ...(data.goal !== undefined && { goal: data.goal }),
            ...(data.config_macros !== undefined && { config_macros: data.config_macros }),
            ...(data.special_rules !== undefined && { special_rules: data.special_rules }),
        })
        .eq('id', planId)
        .select()
        .single();

    if (error) {
        console.error('Error updating plan:', error);
        return { success: false, error: 'Erro ao atualizar plano: ' + error.message };
    }

    revalidatePath('/diet-plans');
    return { success: true, data: updatedPlan };
}

// Helper to get patients for the select input
export async function getMyPatients(): Promise<ActionResult<{ id: string, full_name: string }[]>> {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false, error: 'Não autenticado' };

    const { data, error } = await supabase
        .from('patients')
        .select('id, full_name')
        .eq('nutritionist_id', user.id)
        .order('full_name');

    if (error) return { success: false, error: error.message };

    return { success: true, data };
}

// --- Actions de Refeição e Alimentos ---

export async function getPlanMeals(planId: string): Promise<ActionResult<(DietMeal & { foods: DietMealFood[] })[]>> {
    const supabase = await createClient();

    const { data: meals, error: mealsError } = await supabase
        .from('diet_meals')
        .select(`
            *,
            foods:diet_meal_foods(*)
        `)
        .eq('plan_id', planId)
        .order('order', { ascending: true });

    if (mealsError) {
        console.error('Error fetching meals:', mealsError);
        return { success: false, error: 'Erro ao buscar refeições' };
    }

    // Sort foods by created_at client-side or DB side if needed 
    meals?.forEach(meal => {
        if (meal.foods) {
            meal.foods.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        }
    });

    return { success: true, data: meals || [] };
}

export async function createMeal(planId: string, name: string, time: string): Promise<ActionResult<DietMeal>> {
    const supabase = await createClient();

    const { count } = await supabase
        .from('diet_meals')
        .select('*', { count: 'exact', head: true })
        .eq('plan_id', planId);

    const nextOrder = (count || 0) + 1;

    const { data, error } = await supabase
        .from('diet_meals')
        .insert({
            plan_id: planId,
            name,
            time: time || null,
            order: nextOrder
        })
        .select()
        .single();

    if (error) return { success: false, error: error.message };

    revalidatePath('/diet-plans');
    return { success: true, data };
}

export async function deleteMeal(mealId: string): Promise<ActionResult<void>> {
    const supabase = await createClient();
    const { error } = await supabase.from('diet_meals').delete().eq('id', mealId);
    if (error) return { success: false, error: error.message };
    revalidatePath('/diet-plans');
    return { success: true, data: undefined };
}

export async function updateMealTime(mealId: string, time: string): Promise<ActionResult<void>> {
    const supabase = await createClient();

    const { error } = await supabase
        .from('diet_meals')
        .update({ time })
        .eq('id', mealId);

    if (error) return { success: false, error: error.message };

    revalidatePath('/diet-plans');
    return { success: true, data: undefined };
}

export async function searchFoods(query: string): Promise<ActionResult<Food[]>> {
    const supabase = await createClient();
    if (!query || query.length < 2) return { success: true, data: [] };

    const { data, error } = await supabase
        .from('foods')
        .select('*')
        .ilike('name', `%${query}%`)
        .limit(20);

    if (error) return { success: false, error: error.message };
    return { success: true, data: (data || []) as Food[] };
}

export async function getAllFoods(): Promise<ActionResult<Food[]>> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('foods')
        .select('*')
        .order('name')
        .limit(50);

    if (error) return { success: false, error: error.message };
    return { success: true, data: (data || []) as Food[] };
}

export async function addFoodToMeal(mealId: string, foodId: string, quantity: number): Promise<ActionResult<DietMealFood>> {
    const supabase = await createClient();

    const { data: food, error: foodError } = await supabase
        .from('foods')
        .select('*')
        .eq('id', foodId)
        .single();

    if (foodError || !food) return { success: false, error: 'Alimento não encontrado.' };

    const factor = quantity / food.base_qty;

    const { data, error } = await supabase
        .from('diet_meal_foods')
        .insert({
            meal_id: mealId,
            food_id: foodId,
            name_snapshot: food.name,
            quantity: quantity,
            measure_unit: food.base_unit,
            calories: Math.round(food.calories * factor),
            protein: parseFloat((food.protein * factor).toFixed(1)),
            carbs: parseFloat((food.carbs * factor).toFixed(1)),
            fat: parseFloat((food.fat * factor).toFixed(1)),
        })
        .select()
        .single();

    if (error) return { success: false, error: error.message };

    revalidatePath('/diet-plans');
    return { success: true, data };
}

export async function removeFoodFromMeal(itemId: string): Promise<ActionResult<void>> {
    const supabase = await createClient();
    const { error } = await supabase.from('diet_meal_foods').delete().eq('id', itemId);
    if (error) return { success: false, error: error.message };
    revalidatePath('/diet-plans');
    return { success: true, data: undefined };
}
