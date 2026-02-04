-- Create Enum for Objective
DO $$ BEGIN
    CREATE TYPE public.objective_goal AS ENUM ('weight_loss', 'hypertrophy', 'maintenance', 'reeducation');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create Anamnesis Table (1:1 with Patients)
CREATE TABLE IF NOT EXISTS public.anamnesis (
    patient_id UUID PRIMARY KEY REFERENCES public.patients(id) ON DELETE CASCADE,
    
    -- Storing the structured data as JSONB for flexibility and rapid iteration
    -- The schema is enforced at the application level (Zod/Typescript)
    data JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.anamnesis ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- We need to join with patients table to check nutritionist_id ownership

-- 1. SELECT
CREATE POLICY "Users can view anamnesis of their patients"
ON public.anamnesis FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.patients
        WHERE patients.id = anamnesis.patient_id
        AND patients.nutritionist_id = auth.uid()
    )
);

-- 2. INSERT
CREATE POLICY "Users can insert anamnesis for their patients"
ON public.anamnesis FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.patients
        WHERE patients.id = anamnesis.patient_id
        AND patients.nutritionist_id = auth.uid()
    )
);

-- 3. UPDATE
CREATE POLICY "Users can update anamnesis of their patients"
ON public.anamnesis FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM public.patients
        WHERE patients.id = anamnesis.patient_id
        AND patients.nutritionist_id = auth.uid()
    )
);

-- 4. DELETE
CREATE POLICY "Users can delete anamnesis of their patients"
ON public.anamnesis FOR DELETE
USING (
    EXISTS (
        SELECT 1 FROM public.patients
        WHERE patients.id = anamnesis.patient_id
        AND patients.nutritionist_id = auth.uid()
    )
);

-- Trigger for updated_at
DROP TRIGGER IF EXISTS handle_updated_at ON public.anamnesis;
CREATE TRIGGER handle_updated_at 
BEFORE UPDATE ON public.anamnesis 
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
