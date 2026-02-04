-- Create updated_at trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create foods table (Reference Catalog)
CREATE TABLE IF NOT EXISTS foods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    base_qty NUMERIC NOT NULL DEFAULT 100, -- Base quantity for macros (usually 100g)
    base_unit TEXT NOT NULL DEFAULT 'g', -- 'g' or 'ml'
    calories NUMERIC NOT NULL DEFAULT 0,
    protein NUMERIC NOT NULL DEFAULT 0,
    carbs NUMERIC NOT NULL DEFAULT 0,
    fat NUMERIC NOT NULL DEFAULT 0,
    category TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for foods
ALTER TABLE foods ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone (authenticated) can view foods
CREATE POLICY "Authenticated users can view foods" ON foods
    FOR SELECT
    TO authenticated
    USING (true);

-- Create diet_plans table
CREATE TABLE IF NOT EXISTS diet_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    name TEXT NOT NULL DEFAULT 'Plano Alimentar',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for diet_plans
ALTER TABLE diet_plans ENABLE ROW LEVEL SECURITY;

-- Policy: Nutritionists can manage diet plans for their patients
CREATE POLICY "Nutritionists can manage diet plans for their patients" ON diet_plans
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM patients
            WHERE patients.id = diet_plans.patient_id
            AND patients.nutritionist_id = auth.uid()
        )
    );

-- Create diet_meals table (e.g., "Café da Manhã", "Almoço")
CREATE TABLE IF NOT EXISTS diet_meals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_id UUID NOT NULL REFERENCES diet_plans(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    time TIME, -- Suggested time
    "order" INTEGER NOT NULL DEFAULT 0, -- Display order
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for diet_meals
ALTER TABLE diet_meals ENABLE ROW LEVEL SECURITY;

-- Policy: Nutritionists can manage meals via plan ownership
CREATE POLICY "Nutritionists can manage diet meals" ON diet_meals
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM diet_plans
            JOIN patients ON diet_plans.patient_id = patients.id
            WHERE diet_plans.id = diet_meals.plan_id
            AND patients.nutritionist_id = auth.uid()
        )
    );

-- Create diet_meal_foods table (Items in a meal)
CREATE TABLE IF NOT EXISTS diet_meal_foods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meal_id UUID NOT NULL REFERENCES diet_meals(id) ON DELETE CASCADE,
    food_id UUID REFERENCES foods(id) ON DELETE SET NULL, -- Keep record even if food ref changes, or store snapshot? For MVP ref is fine.
    name_snapshot TEXT NOT NULL, -- Snapshot of food name in case catalog changes
    quantity NUMERIC NOT NULL, -- Quantity consumed
    measure_unit TEXT NOT NULL DEFAULT 'g', -- Unit used (g, colher, unidade)
    
    -- Snapshot macros for this specific portion (calculated at insert/update time by frontend/backend)
    calories NUMERIC NOT NULL DEFAULT 0,
    protein NUMERIC NOT NULL DEFAULT 0,
    carbs NUMERIC NOT NULL DEFAULT 0,
    fat NUMERIC NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for diet_meal_foods
ALTER TABLE diet_meal_foods ENABLE ROW LEVEL SECURITY;

-- Policy: Nutritionists can manage foods in meals
CREATE POLICY "Nutritionists can manage diet meal foods" ON diet_meal_foods
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM diet_meals
            JOIN diet_plans ON diet_meals.plan_id = diet_plans.id
            JOIN patients ON diet_plans.patient_id = patients.id
            WHERE diet_meals.id = diet_meal_foods.meal_id
            AND patients.nutritionist_id = auth.uid()
        )
    );

-- Triggers for updated_at
CREATE TRIGGER update_diet_plans_updated_at BEFORE UPDATE ON diet_plans FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_diet_meals_updated_at BEFORE UPDATE ON diet_meals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_diet_meal_foods_updated_at BEFORE UPDATE ON diet_meal_foods FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_foods_updated_at BEFORE UPDATE ON foods FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Seed Basic Foods (MVP Seed)
INSERT INTO foods (name, calories, protein, carbs, fat, category) VALUES
('Arroz Branco Cozido', 128, 2.5, 28.1, 0.2, 'Cereais'),
('Feijão Carioca Cozido', 76, 4.8, 13.6, 0.5, 'Leguminosas'),
('Peito de Frango Grelhado', 159, 32.0, 0, 2.5, 'Carnes'),
('Ovo cozido', 146, 13.3, 0.6, 9.5, 'Ovos'),
('Banana Prata', 98, 1.3, 26.0, 0.1, 'Frutas'),
('Aveia em Flocos', 394, 13.9, 66.6, 8.5, 'Cereais'),
('Leite Integral', 58, 3.1, 4.6, 3.2, 'Laticínios'),
('Batata Doce Cozida', 77, 0.6, 18.4, 0.1, 'Tubérculos'),
('Azeite de Oliva', 884, 0, 0, 100, 'Óleos'),
('Castanha do Pará', 676, 14.5, 15.1, 63.5, 'Oleaginosas')
ON CONFLICT DO NOTHING;
