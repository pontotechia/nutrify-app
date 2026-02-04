-- Create Nutritional Plans Table
CREATE TABLE IF NOT EXISTS public.nutritional_plans (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    
    -- Calculation Metadata
    method TEXT NOT NULL DEFAULT 'harris' CHECK (method IN ('harris', 'fao', 'mifflin')),
    basal_metabolic_rate NUMERIC NOT NULL CHECK (basal_metabolic_rate > 0),
    activity_factor NUMERIC NOT NULL CHECK (activity_factor >= 1.0),
    
    -- Goals and Targets
    goal_type TEXT NOT NULL CHECK (goal_type IN ('lose', 'maintain', 'gain', 'hypertrophy')),
    caloric_goal NUMERIC NOT NULL CHECK (caloric_goal > 0),
    
    -- Macro Distribution (%)
    protein_pct NUMERIC NOT NULL CHECK (protein_pct >= 0 AND protein_pct <= 100),
    carb_pct NUMERIC NOT NULL CHECK (carb_pct >= 0 AND carb_pct <= 100),
    fat_pct NUMERIC NOT NULL CHECK (fat_pct >= 0 AND fat_pct <= 100),
    
    -- Macro Distribution (g)
    protein_g NUMERIC NOT NULL CHECK (protein_g >= 0),
    carb_g NUMERIC NOT NULL CHECK (carb_g >= 0),
    fat_g NUMERIC NOT NULL CHECK (fat_g >= 0),
    
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.nutritional_plans ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_nutritional_plans_patient_id ON public.nutritional_plans(patient_id);

-- RLS Policies
-- Users can only see/edit plans for their own patients
CREATE POLICY "Nutritionists can manage plans of their patients" 
ON public.nutritional_plans
FOR ALL
USING (
    patient_id IN (
        SELECT id FROM public.patients 
        WHERE nutritionist_id = auth.uid()
    )
)
WITH CHECK (
    patient_id IN (
        SELECT id FROM public.patients 
        WHERE nutritionist_id = auth.uid()
    )
);

-- Updated_at Trigger
DROP TRIGGER IF EXISTS handle_updated_at ON public.nutritional_plans;
CREATE TRIGGER handle_updated_at 
BEFORE UPDATE ON public.nutritional_plans 
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
