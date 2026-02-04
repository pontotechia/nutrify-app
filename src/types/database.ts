export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            tenants: {
                Row: {
                    id: string
                    name: string
                    slug: string
                    subdomain: string | null
                    primary_color: string
                    secondary_color: string
                    logo_url: string | null
                    settings: Json
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    name: string
                    slug: string
                    subdomain?: string | null
                    primary_color?: string
                    secondary_color?: string
                    logo_url?: string | null
                    settings?: Json
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    name?: string
                    slug?: string
                    subdomain?: string | null
                    primary_color?: string
                    secondary_color?: string
                    logo_url?: string | null
                    settings?: Json
                    created_at?: string
                    updated_at?: string
                }
                Relationships: []
            }
            profiles: {
                Row: {
                    id: string
                    tenant_id: string
                    email: string
                    full_name: string | null
                    avatar_url: string | null
                    phone: string | null
                    role: 'nutritionist' | 'admin' | 'owner'
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id: string
                    tenant_id: string
                    email: string
                    full_name?: string | null
                    avatar_url?: string | null
                    phone?: string | null
                    role?: 'nutritionist' | 'admin' | 'owner'
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    tenant_id?: string
                    email?: string
                    full_name?: string | null
                    avatar_url?: string | null
                    phone?: string | null
                    role?: 'nutritionist' | 'admin' | 'owner'
                    created_at?: string
                    updated_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "profiles_tenant_id_fkey"
                        columns: ["tenant_id"]
                        referencedRelation: "tenants"
                        referencedColumns: ["id"]
                    }
                ]
            }
            patients: {
                Row: {
                    id: string
                    nutritionist_id: string
                    full_name: string
                    email: string | null
                    birth_date: string
                    gender: 'M' | 'F'
                    height: number
                    weight: number
                    activity_level: Database['public']['Enums']['activity_level']
                    allergies: string[]
                    phone: string | null
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    nutritionist_id: string
                    full_name: string
                    email?: string | null
                    birth_date: string
                    gender: 'M' | 'F'
                    height: number
                    weight: number
                    activity_level: Database['public']['Enums']['activity_level']
                    allergies?: string[]
                    phone?: string | null
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    nutritionist_id?: string
                    full_name?: string
                    email?: string | null
                    birth_date?: string
                    gender?: 'M' | 'F'
                    height?: number
                    weight?: number
                    activity_level?: Database['public']['Enums']['activity_level']
                    allergies?: string[]
                    phone?: string | null
                    created_at?: string
                    updated_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "patients_nutritionist_id_fkey"
                        columns: ["nutritionist_id"]
                        referencedRelation: "profiles"
                        referencedColumns: ["id"]
                    }
                ]
            }
            anamnesis: {
                Row: {
                    patient_id: string
                    data: Json
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    patient_id: string
                    data: Json
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    patient_id?: string
                    data?: Json
                    created_at?: string
                    updated_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "anamnesis_patient_id_fkey"
                        columns: ["patient_id"]
                        referencedRelation: "patients"
                        referencedColumns: ["id"]
                    }
                ]
            }
            nutritional_plans: {
                Row: {
                    id: string
                    patient_id: string
                    method: 'harris' | 'fao' | 'mifflin'
                    basal_metabolic_rate: number
                    activity_factor: number
                    goal_type: 'lose' | 'maintain' | 'gain' | 'hypertrophy'
                    caloric_goal: number
                    protein_pct: number
                    carb_pct: number
                    fat_pct: number
                    protein_g: number
                    carb_g: number
                    fat_g: number
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    patient_id: string
                    method?: 'harris' | 'fao' | 'mifflin'
                    basal_metabolic_rate: number
                    activity_factor: number
                    goal_type: 'lose' | 'maintain' | 'gain' | 'hypertrophy'
                    caloric_goal: number
                    protein_pct: number
                    carb_pct: number
                    fat_pct: number
                    protein_g: number
                    carb_g: number
                    fat_g: number
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    patient_id?: string
                    method?: 'harris' | 'fao' | 'mifflin'
                    basal_metabolic_rate?: number
                    activity_factor?: number
                    goal_type?: 'lose' | 'maintain' | 'gain' | 'hypertrophy'
                    caloric_goal?: number
                    protein_pct?: number
                    carb_pct?: number
                    fat_pct?: number
                    protein_g?: number
                    carb_g?: number
                    fat_g?: number
                    created_at?: string
                    updated_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "nutritional_plans_patient_id_fkey"
                        columns: ["patient_id"]
                        referencedRelation: "patients"
                        referencedColumns: ["id"]
                    }
                ]
            }
            foods: {
                Row: {
                    id: string
                    name: string
                    base_qty: number
                    base_unit: string
                    calories: number
                    protein: number
                    carbs: number
                    fat: number
                    category: string | null
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    name: string
                    base_qty?: number
                    base_unit?: string
                    calories?: number
                    protein?: number
                    carbs?: number
                    fat?: number
                    category?: string | null
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    name?: string
                    base_qty?: number
                    base_unit?: string
                    calories?: number
                    protein?: number
                    carbs?: number
                    fat?: number
                    category?: string | null
                    created_at?: string
                    updated_at?: string
                }
                Relationships: []
            }
            diet_plans: {
                Row: {
                    id: string
                    patient_id: string
                    name: string
                    is_active: boolean
                    created_at: string
                    updated_at: string
                    goal: string | null
                    start_date: string | null
                    end_date: string | null
                    config_macros: Json | null
                    special_rules: string[] | null
                    recommendations: string | null
                }
                Insert: {
                    id?: string
                    patient_id: string
                    name?: string
                    is_active?: boolean
                    created_at?: string
                    updated_at?: string
                    goal?: string | null
                    start_date?: string | null
                    end_date?: string | null
                    config_macros?: Json | null
                    special_rules?: string[] | null
                    recommendations?: string | null
                }
                Update: {
                    id?: string
                    patient_id?: string
                    name?: string
                    is_active?: boolean
                    created_at?: string
                    updated_at?: string
                    goal?: string | null
                    start_date?: string | null
                    end_date?: string | null
                    config_macros?: Json | null
                    special_rules?: string[] | null
                    recommendations?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "diet_plans_patient_id_fkey"
                        columns: ["patient_id"]
                        referencedRelation: "patients"
                        referencedColumns: ["id"]
                    }
                ]
            }
            diet_meals: {
                Row: {
                    id: string
                    plan_id: string
                    name: string
                    time: string | null
                    order: number
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    plan_id: string
                    name: string
                    time?: string | null
                    order?: number
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    plan_id?: string
                    name?: string
                    time?: string | null
                    order?: number
                    created_at?: string
                    updated_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "diet_meals_plan_id_fkey"
                        columns: ["plan_id"]
                        referencedRelation: "diet_plans"
                        referencedColumns: ["id"]
                    }
                ]
            }
            diet_meal_foods: {
                Row: {
                    id: string
                    meal_id: string
                    food_id: string | null
                    name_snapshot: string
                    quantity: number
                    measure_unit: string
                    calories: number
                    protein: number
                    carbs: number
                    fat: number
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    meal_id: string
                    food_id?: string | null
                    name_snapshot: string
                    quantity: number
                    measure_unit?: string
                    calories?: number
                    protein?: number
                    carbs?: number
                    fat?: number
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    meal_id?: string
                    food_id?: string | null
                    name_snapshot?: string
                    quantity?: number
                    measure_unit?: string
                    calories?: number
                    protein?: number
                    carbs?: number
                    fat?: number
                    created_at?: string
                    updated_at?: string
                }
                Relationships: [
                    {
                        foreignKeyName: "diet_meal_foods_meal_id_fkey"
                        columns: ["meal_id"]
                        referencedRelation: "diet_meals"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "diet_meal_foods_food_id_fkey"
                        columns: ["food_id"]
                        referencedRelation: "foods"
                        referencedColumns: ["id"]
                    }
                ]
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            [_ in never]: never
        }
        Enums: {
            activity_level: 'sedentary' | 'light' | 'moderate' | 'intense'
        }
        CompositeTypes: {
            [_ in never]: never
        }
    }
}

// Helper types for better DX
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T]

// Specific table types
export type Patient = Tables<'patients'>
export type PatientInsert = Database['public']['Tables']['patients']['Insert']
export type PatientUpdate = Database['public']['Tables']['patients']['Update']
export type AnamnesisRow = Tables<'anamnesis'>
export type AnamnesisInsert = Database['public']['Tables']['anamnesis']['Insert']
export type AnamnesisUpdate = Database['public']['Tables']['anamnesis']['Update']
export type ActivityLevel = Enums<'activity_level'>

export type NutritionalPlan = Tables<'nutritional_plans'>
export type NutritionalPlanInsert = Database['public']['Tables']['nutritional_plans']['Insert']
export type NutritionalPlanUpdate = Database['public']['Tables']['nutritional_plans']['Update']

export type Food = Tables<'foods'>
export type DietPlan = Tables<'diet_plans'>
export type DietMeal = Tables<'diet_meals'>
export type DietMealFood = Tables<'diet_meal_foods'>
