-- Create Enum for Activity Level (if not exists pattern to be safe)
CREATE EXTENSION IF NOT EXISTS moddatetime SCHEMA extensions;

DO $$ BEGIN
    CREATE TYPE public.activity_level AS ENUM ('sedentary', 'light', 'moderate', 'intense');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create Patients Table
CREATE TABLE IF NOT EXISTS public.patients (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nutritionist_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT,
    birth_date DATE NOT NULL,
    gender TEXT NOT NULL CHECK (gender IN ('M', 'F')),
    height NUMERIC NOT NULL CHECK (height > 0 AND height < 300), -- cm sanity check (3m limit)
    weight NUMERIC NOT NULL CHECK (weight > 0 AND weight < 600), -- kg sanity check (600kg limit)
    activity_level public.activity_level NOT NULL,
    allergies TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;

-- Create Indexes for Performance
CREATE INDEX IF NOT EXISTS patients_nutritionist_id_idx ON public.patients(nutritionist_id);
CREATE INDEX IF NOT EXISTS patients_full_name_idx ON public.patients(full_name);

-- RLS Policies (Rigorous Isolation)

-- 1. SELECT Policy
CREATE POLICY "Users can view their own patients" 
ON public.patients FOR SELECT 
USING (auth.uid() = nutritionist_id);

-- 2. INSERT Policy
CREATE POLICY "Users can create patients for themselves" 
ON public.patients FOR INSERT 
WITH CHECK (auth.uid() = nutritionist_id);

-- 3. UPDATE Policy
CREATE POLICY "Users can update their own patients" 
ON public.patients FOR UPDATE 
USING (auth.uid() = nutritionist_id);

-- 4. DELETE Policy
CREATE POLICY "Users can delete their own patients" 
ON public.patients FOR DELETE 
USING (auth.uid() = nutritionist_id);

-- Add updated_at trigger for automatic timestamp management
-- Assuming moddatetime extension is executed/enabled in previous migrations
DROP TRIGGER IF EXISTS handle_updated_at ON public.patients;
CREATE TRIGGER handle_updated_at 
BEFORE UPDATE ON public.patients 
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
