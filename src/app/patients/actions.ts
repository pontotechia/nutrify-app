'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';
import type { Patient, PatientInsert, PatientUpdate, ActivityLevel } from '@/types/database';
import type { AnamnesisData, AnamnesisRecord } from '@/types/anamnesis';

// Zod Schemas
const activityLevelSchema = z.enum(['sedentary', 'light', 'moderate', 'intense']);
const genderSchema = z.enum(['M', 'F']);

const patientBaseSchema = z.object({
    full_name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
    email: z.string().email('Email inválido').nullable().optional(),
    phone: z.string().nullable().optional(),
    birth_date: z.string().refine((date) => {
        const parsed = new Date(date);
        return !isNaN(parsed.getTime()) && parsed < new Date();
    }, 'Data de nascimento deve ser uma data passada válida'),
    gender: genderSchema,
    height: z.number()
        .min(50, 'Altura mínima: 50cm. Informe em centímetros (ex: 175 para 1.75m)')
        .max(250, 'Altura máxima: 250cm'),
    weight: z.number()
        .min(20, 'Peso mínimo: 20kg')
        .max(500, 'Peso máximo: 500kg'),
    activity_level: activityLevelSchema,
    allergies: z.array(z.string()).default([]),
});

const createPatientSchema = patientBaseSchema;
const updatePatientSchema = patientBaseSchema.partial();

// Anamnesis Zod Schema
const anamnesisSchema = z.object({
    objective: z.enum(['weight_loss', 'hypertrophy', 'maintenance', 'reeducation']),
    lifestyle: z.object({
        activity_level: z.enum(['sedentary', 'lightly_active', 'moderately_active', 'very_active']),
        sleep_hours: z.number().min(0).max(24, 'Horas de sono devem estar entre 0 e 24'),
        smoker: z.boolean(),
        alcohol_frequency: z.enum(['never', 'socially', 'frequently']),
    }),
    nutrition: z.object({
        meals_per_day: z.number().min(1).max(10, 'Refeições por dia devem estar entre 1 e 10'),
        water_intake_liters: z.number().min(0).max(10, 'Ingestão de água deve estar entre 0 e 10 litros'),
        allergies: z.array(z.string()).default([]),
        food_aversions: z.string().optional().default(''),
    }),
    clinical: z.object({
        pathologies: z.string().optional().default(''),
        medications: z.string().optional().default(''),
    }),
});

// Helper function for error translation
function translateSupabaseError(error: string): string {
    if (error.includes('duplicate key')) return 'Paciente já cadastrado.';
    if (error.includes('violates foreign key')) return 'Erro de referência. Tente novamente.';
    if (error.includes('violates check constraint')) return 'Dados inválidos. Verifique os valores.';
    return `Erro: ${error}`;
}

// Type for action results
type ActionResult<T = void> =
    | { success: true; data: T }
    | { success: false; error: string };

/**
 * Get all patients for the authenticated nutritionist
 */
export async function getPatients(): Promise<ActionResult<Patient[]>> {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { success: false, error: 'Não autenticado.' };
    }

    const { data, error } = await supabase
        .from('patients')
        .select('*')
        .order('full_name', { ascending: true });

    if (error) {
        return { success: false, error: translateSupabaseError(error.message) };
    }

    return { success: true, data: data || [] };
}

/**
 * Get a single patient by ID
 */
export async function getPatient(id: string): Promise<ActionResult<Patient>> {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { success: false, error: 'Não autenticado.' };
    }

    const { data, error } = await supabase
        .from('patients')
        .select('*')
        .eq('id', id)
        .single();

    if (error) {
        if (error.code === 'PGRST116') {
            return { success: false, error: 'Paciente não encontrado.' };
        }
        return { success: false, error: translateSupabaseError(error.message) };
    }

    return { success: true, data };
}

/**
 * Create a new patient
 */
export async function createPatient(formData: FormData): Promise<ActionResult<Patient>> {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { success: false, error: 'Não autenticado.' };
    }

    // Parse form data
    const rawData = {
        full_name: formData.get('full_name') as string,
        email: formData.get('email') as string || null,
        phone: formData.get('phone') as string || null,
        birth_date: formData.get('birth_date') as string,
        gender: formData.get('gender') as 'M' | 'F',
        height: parseFloat(formData.get('height') as string),
        weight: parseFloat(formData.get('weight') as string),
        activity_level: formData.get('activity_level') as ActivityLevel,
        allergies: (formData.get('allergies') as string || '').split(',').map(s => s.trim()).filter(Boolean),
    };

    // Validate with Zod
    const validation = createPatientSchema.safeParse(rawData);
    if (!validation.success) {
        const firstError = validation.error.issues[0];
        return { success: false, error: firstError.message };
    }

    const patientData: PatientInsert = {
        ...validation.data,
        nutritionist_id: user.id,
    };

    const { data, error } = await supabase
        .from('patients')
        .insert(patientData)
        .select()
        .single();

    if (error) {
        return { success: false, error: translateSupabaseError(error.message) };
    }

    revalidatePath('/patients');
    return { success: true, data };
}

/**
 * Update an existing patient
 */
export async function updatePatient(id: string, formData: FormData): Promise<ActionResult<Patient>> {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { success: false, error: 'Não autenticado.' };
    }

    // Parse form data (only include provided fields)
    const rawData: Record<string, unknown> = {};

    const fullName = formData.get('full_name');
    if (fullName) rawData.full_name = fullName as string;

    const email = formData.get('email');
    if (email !== undefined) rawData.email = email as string || null;

    const phone = formData.get('phone');
    if (phone !== undefined) rawData.phone = phone as string || null;

    const birthDate = formData.get('birth_date');
    if (birthDate) rawData.birth_date = birthDate as string;

    const gender = formData.get('gender');
    if (gender) rawData.gender = gender as 'M' | 'F';

    const height = formData.get('height');
    if (height) rawData.height = parseFloat(height as string);

    const weight = formData.get('weight');
    if (weight) rawData.weight = parseFloat(weight as string);

    const activityLevel = formData.get('activity_level');
    if (activityLevel) rawData.activity_level = activityLevel as ActivityLevel;

    const allergies = formData.get('allergies');
    if (allergies !== null) {
        rawData.allergies = (allergies as string).split(',').map(s => s.trim()).filter(Boolean);
    }

    // Validate with Zod
    const validation = updatePatientSchema.safeParse(rawData);
    if (!validation.success) {
        const firstError = validation.error.issues[0];
        return { success: false, error: firstError.message };
    }

    const updateData: PatientUpdate = validation.data;

    const { data, error } = await supabase
        .from('patients')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

    if (error) {
        if (error.code === 'PGRST116') {
            return { success: false, error: 'Paciente não encontrado.' };
        }
        return { success: false, error: translateSupabaseError(error.message) };
    }

    revalidatePath('/patients');
    return { success: true, data };
}

/**
 * Delete a patient
 */
export async function deletePatient(id: string): Promise<ActionResult> {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { success: false, error: 'Não autenticado.' };
    }

    const { error } = await supabase
        .from('patients')
        .delete()
        .eq('id', id);

    if (error) {
        return { success: false, error: translateSupabaseError(error.message) };
    }

    revalidatePath('/patients');
    return { success: true, data: undefined };
}

/**
 * Get anamnesis for a patient
 */
export async function getAnamnesis(patientId: string): Promise<ActionResult<AnamnesisRecord | null>> {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { success: false, error: 'Não autenticado.' };
    }

    const { data, error } = await supabase
        .from('anamnesis')
        .select('*')
        .eq('patient_id', patientId)
        .single();

    if (error) {
        if (error.code === 'PGRST116') {
            // No anamnesis record yet - return null
            return { success: true, data: null };
        }
        return { success: false, error: translateSupabaseError(error.message) };
    }

    return { success: true, data: data as unknown as AnamnesisRecord };
}

/**
 * Save or update anamnesis for a patient
 */
export async function saveAnamnesis(
    patientId: string,
    data: AnamnesisData
): Promise<ActionResult<AnamnesisRecord>> {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { success: false, error: 'Não autenticado.' };
    }

    // Validate data
    const validation = anamnesisSchema.safeParse(data);
    if (!validation.success) {
        const firstError = validation.error.issues[0];
        return { success: false, error: firstError.message };
    }

    // Upsert: insert if not exists, update if exists
    const { data: result, error } = await supabase
        .from('anamnesis')
        .upsert({
            patient_id: patientId,
            data: validation.data,
        })
        .select()
        .single();

    if (error) {
        return { success: false, error: translateSupabaseError(error.message) };
    }

    revalidatePath(`/patients/${patientId}`);
    return { success: true, data: result as unknown as AnamnesisRecord };
}
