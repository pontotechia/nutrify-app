export type ActivityLevel = 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active';
export type Objective = 'weight_loss' | 'hypertrophy' | 'maintenance' | 'reeducation';

export interface AnamnesisData {
    // Bloco 1: Objetivo Principal
    objective: Objective;

    // Bloco 2: Estilo de Vida
    lifestyle: {
        activity_level: ActivityLevel;
        sleep_hours: number;
        smoker: boolean;
        alcohol_frequency: 'never' | 'socially' | 'frequently';
    };

    // Bloco 3: Nutrição & Adesão
    nutrition: {
        meals_per_day: number;
        water_intake_liters: number;
        allergies: string[];
        food_aversions: string;
    };

    // Bloco 4: Clínico
    clinical: {
        pathologies: string;
        medications: string;
    };
}

export interface AnamnesisRecord {
    patient_id: string;
    data: AnamnesisData;
    created_at: string;
    updated_at: string;
}
