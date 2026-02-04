'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';
import type { NutritionalPlan, NutritionalPlanInsert } from '@/types/database';

// Zod Schema for validation
const nutritionalPlanSchema = z.object({
    method: z.enum(['harris', 'fao', 'mifflin']).default('harris'),
    basal_metabolic_rate: z.number().positive('TMB deve ser positivo'),
    activity_factor: z.number().min(1.0, 'Fator deve ser >= 1.0'),
    goal_type: z.enum(['lose', 'maintain', 'gain', 'hypertrophy']),
    caloric_goal: z.number().positive('Meta calórica deve ser positiva'),
    protein_pct: z.number().min(0).max(100),
    carb_pct: z.number().min(0).max(100),
    fat_pct: z.number().min(0).max(100),
    protein_g: z.number().min(0),
    carb_g: z.number().min(0),
    fat_g: z.number().min(0),
});

// Type for action results
type ActionResult<T = void> =
    | { success: true; data: T }
    | { success: false; error: string };

/**
 * Get the most recent nutritional plan for a patient
 */
export async function getNutritionalPlan(
    patientId: string
): Promise<ActionResult<NutritionalPlan | null>> {
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
        return { success: false, error: 'Usuário não autenticado' };
    }

    const { data, error } = await supabase
        .from('nutritional_plans')
        .select('*')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

    if (error) {
        console.error('[getNutritionalPlan] Error:', error);
        return { success: false, error: 'Erro ao buscar planejamento' };
    }

    return { success: true, data };
}

/**
 * Save or update nutritional plan for a patient
 */
export async function saveNutritionalPlan(
    patientId: string,
    planData: z.infer<typeof nutritionalPlanSchema>
): Promise<ActionResult<NutritionalPlan>> {
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
        return { success: false, error: 'Usuário não autenticado' };
    }

    // Validate input
    const validation = nutritionalPlanSchema.safeParse(planData);
    if (!validation.success) {
        const errorMsg = validation.error.issues.map(e => e.message).join(', ');
        return { success: false, error: errorMsg };
    }

    // Validate macro percentages sum to 100
    const { protein_pct, carb_pct, fat_pct } = validation.data;
    if (Math.abs(protein_pct + carb_pct + fat_pct - 100) > 0.5) {
        return { success: false, error: 'A soma dos macros deve ser 100%' };
    }

    // Check if plan already exists
    const { data: existingPlan } = await supabase
        .from('nutritional_plans')
        .select('id')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

    if (existingPlan) {
        // Update existing plan
        const { data, error } = await supabase
            .from('nutritional_plans')
            .update(validation.data)
            .eq('id', existingPlan.id)
            .select()
            .single();

        if (error) {
            console.error('[saveNutritionalPlan] Update error:', error);
            return { success: false, error: 'Erro ao atualizar planejamento' };
        }

        revalidatePath(`/patients/${patientId}`);
        return { success: true, data };
    } else {
        // Create new plan
        const insertData: NutritionalPlanInsert = {
            patient_id: patientId,
            ...validation.data,
        };

        const { data, error } = await supabase
            .from('nutritional_plans')
            .insert(insertData)
            .select()
            .single();

        if (error) {
            console.error('[saveNutritionalPlan] Insert error:', error);
            return { success: false, error: 'Erro ao salvar planejamento' };
        }

        revalidatePath(`/patients/${patientId}`);
        return { success: true, data };
    }
}

