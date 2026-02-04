import { z } from 'zod';

export const dietPlanSchema = z.object({
    patient_id: z.string().uuid('Selecione um paciente válido'),
    title: z.string().min(3, 'Título deve ter pelo menos 3 caracteres'),
    goal: z.string().min(3, 'Objetivo deve ter pelo menos 3 caracteres'),
    start_date: z.string().refine(val => !isNaN(Date.parse(val)), 'Data inválida'),
    end_date: z.string().nullable().optional(),
    observations: z.string().optional(),
    config_macros: z.object({
        calories: z.number().min(0),
        protein_pct: z.number().min(0).max(100),
        carb_pct: z.number().min(0).max(100),
        fat_pct: z.number().min(0).max(100),
    }),
    special_rules: z.array(z.string()).default([]),
    recommendations: z.string().optional(),
});

export type DietPlanFormData = z.infer<typeof dietPlanSchema>;
