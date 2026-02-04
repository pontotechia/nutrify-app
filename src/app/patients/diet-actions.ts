'use server'

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { Food, DietPlan, DietMeal, DietMealFood } from '@/types/database';

// Tipos de Retorno
type ActionResult<T> = { success: true; data: T } | { success: false; error: string };

// --- Actions de Plano ---

export async function getDietPlan(patientId: string): Promise<ActionResult<{ plan: DietPlan, meals: (DietMeal & { foods: DietMealFood[] })[] }>> {
    const supabase = await createClient();

    try {
        const { data: planData, error: planErrorData } = await supabase
            .from('diet_plans')
            .select('*')
            .eq('patient_id', patientId)
            .eq('is_active', true)
            .single();

        let plan = planData;

        if (planErrorData && planErrorData.code === 'PGRST116') {
            const { data: newPlan, error: createError } = await supabase
                .from('diet_plans')
                .insert({ patient_id: patientId, name: 'Plano Atual' })
                .select()
                .single();

            if (createError) throw new Error("Erro ao criar plano inicial: " + createError.message);
            plan = newPlan;
        } else if (planErrorData) {
            throw planErrorData;
        }

        if (!plan) throw new Error("Falha crítica ao obter plano.");

        const { data: meals, error: mealsError } = await supabase
            .from('diet_meals')
            .select(`
                *,
                foods:diet_meal_foods(*)
            `)
            .eq('plan_id', plan.id)
            .order('order', { ascending: true });

        if (mealsError) throw mealsError;

        meals?.forEach(meal => {
            if (meal.foods) {
                meal.foods.sort((a: DietMealFood, b: DietMealFood) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
            }
        });

        return { success: true, data: { plan: plan as DietPlan, meals: meals || [] } };

    } catch (error: unknown) {
        console.error('Erro ao buscar plano alimentar:', error);
        return { success: false, error: 'Falha ao carregar plano alimentar.' };
    }
}

// --- Actions de Refeição ---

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

    revalidatePath('/patients/[id]', 'page');
    return { success: true, data };
}

export async function updateMeal(mealdId: string, name: string, time: string): Promise<ActionResult<void>> {
    const supabase = await createClient();
    const { error } = await supabase
        .from('diet_meals')
        .update({ name, time })
        .eq('id', mealdId);

    if (error) return { success: false, error: error.message };
    revalidatePath('/patients/[id]', 'page');
    return { success: true, data: undefined };
}

export async function deleteMeal(mealId: string): Promise<ActionResult<void>> {
    const supabase = await createClient();
    const { error } = await supabase.from('diet_meals').delete().eq('id', mealId);
    if (error) return { success: false, error: error.message };
    revalidatePath('/patients/[id]', 'page');
    return { success: true, data: undefined };
}

// --- Actions de Alimentos (Item do Cardápio) ---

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

    revalidatePath('/patients/[id]', 'page');
    return { success: true, data };
}

export async function removeFoodFromMeal(itemId: string): Promise<ActionResult<void>> {
    const supabase = await createClient();
    const { error } = await supabase.from('diet_meal_foods').delete().eq('id', itemId);
    if (error) return { success: false, error: error.message };
    revalidatePath('/patients/[id]', 'page');
    return { success: true, data: undefined };
}

export async function updateFoodQuantity(itemId: string, newQuantity: number): Promise<ActionResult<void>> {
    const supabase = await createClient();

    const { data: item, error: itemError } = await supabase
        .from('diet_meal_foods')
        .select(`*, food:foods(*)`)
        .eq('id', itemId)
        .single();

    if (itemError || !item) return { success: false, error: 'Item não encontrado.' };

    const food = item.food as Food;
    let factor = 1;

    if (food) {
        factor = newQuantity / food.base_qty;
    } else {
        factor = newQuantity / item.quantity;
    }

    const updates = food ? {
        calories: Math.round(food.calories * factor),
        protein: parseFloat((food.protein * factor).toFixed(1)),
        carbs: parseFloat((food.carbs * factor).toFixed(1)),
        fat: parseFloat((food.fat * factor).toFixed(1)),
    } : {
        calories: Math.round(item.calories * factor),
        protein: parseFloat((item.protein * factor).toFixed(1)),
        carbs: parseFloat((item.carbs * factor).toFixed(1)),
        fat: parseFloat((item.fat * factor).toFixed(1)),
    };

    const { error } = await supabase
        .from('diet_meal_foods')
        .update({
            quantity: newQuantity,
            ...updates
        })
        .eq('id', itemId);

    if (error) return { success: false, error: error.message };
    revalidatePath('/patients/[id]', 'page');
    return { success: true, data: undefined };
}

export async function searchFoods(query: string, macroFilter?: 'protein' | 'carbs' | 'fat'): Promise<ActionResult<Food[]>> {
    const supabase = await createClient();

    let dbQuery = supabase.from('foods').select('*');

    if (query && query.length >= 2) {
        dbQuery = dbQuery.ilike('name', `%${query}%`);
    }

    if (macroFilter === 'protein') {
        dbQuery = dbQuery.gt('protein', 10).order('protein', { ascending: false });
    } else if (macroFilter === 'carbs') {
        dbQuery = dbQuery.gt('carbs', 15).order('carbs', { ascending: false });
    } else if (macroFilter === 'fat') {
        dbQuery = dbQuery.gt('fat', 10).order('fat', { ascending: false });
    } else {
        dbQuery = dbQuery.order('name', { ascending: true });
    }

    const { data, error } = await dbQuery.limit(50);

    if (error) return { success: false, error: error.message };
    return { success: true, data: data || [] };
}
