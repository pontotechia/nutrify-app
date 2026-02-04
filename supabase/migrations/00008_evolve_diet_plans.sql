-- Migration to evolve diet_plans table to Meal Plans with robust configuration
ALTER TABLE diet_plans
ADD COLUMN IF NOT EXISTS goal TEXT,
ADD COLUMN IF NOT EXISTS start_date DATE,
ADD COLUMN IF NOT EXISTS end_date DATE,
ADD COLUMN IF NOT EXISTS config_macros JSONB DEFAULT '{"calories": 0, "protein": 0, "carbs": 0, "fat": 0}',
ADD COLUMN IF NOT EXISTS special_rules TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS recommendations TEXT;
