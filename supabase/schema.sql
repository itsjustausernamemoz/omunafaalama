-- Create the farms table
CREATE TABLE IF NOT EXISTS farms (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  name TEXT NOT NULL,
  data JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Normalized Tables for Advanced Reporting & Mobile Sync
-- These tables can be used for deep queries or separate API integrations

-- Sales Register
CREATE TABLE IF NOT EXISTS sales (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    farm_id UUID REFERENCES farms(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    enterprise TEXT NOT NULL, -- 'sheep', 'goat', 'cattle'
    sale_type TEXT NOT NULL, -- 'auction', 'private', 'abattoir'
    buyer TEXT,
    head_count INTEGER NOT NULL,
    avg_weight_kg DECIMAL(10,2),
    price_per_kg DECIMAL(10,2),
    total_amount DECIMAL(15,2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Livestock Purchases
CREATE TABLE IF NOT EXISTS livestock_purchases (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    farm_id UUID REFERENCES farms(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    enterprise TEXT NOT NULL,
    description TEXT NOT NULL,
    count INTEGER NOT NULL,
    total_value DECIMAL(15,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Health & Vaccination Log
CREATE TABLE IF NOT EXISTS health_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    farm_id UUID REFERENCES farms(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    enterprise TEXT NOT NULL,
    description TEXT NOT NULL,
    cost DECIMAL(15,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Animal Register (Individual Tracking)
CREATE TABLE IF NOT EXISTS animals (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    farm_id UUID REFERENCES farms(id) ON DELETE CASCADE,
    eartag TEXT NOT NULL,
    species TEXT NOT NULL,
    breed TEXT,
    sex TEXT NOT NULL,
    dob DATE,
    status TEXT NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(farm_id, eartag)
);

-- Birth & Breeding Records
CREATE TABLE IF NOT EXISTS birth_records (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    farm_id UUID REFERENCES farms(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    species TEXT NOT NULL,
    dam_eartag TEXT NOT NULL,
    sire_eartag TEXT,
    offspring_count INTEGER NOT NULL DEFAULT 1,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Employees & Payroll
CREATE TABLE IF NOT EXISTS employees (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    farm_id UUID REFERENCES farms(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    start_date DATE,
    monthly_salary DECIMAL(15,2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Row Level Security Policies
ALTER TABLE farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE livestock_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE animals ENABLE ROW LEVEL SECURITY;
ALTER TABLE birth_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

-- Dynamic Policies (User can only see/edit their own data)
CREATE POLICY "Users own their farms" ON farms FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own their sales" ON sales FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own their purchases" ON livestock_purchases FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own their health logs" ON health_logs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own their animals" ON animals FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own their births" ON birth_records FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own their employees" ON employees FOR ALL USING (auth.uid() = user_id);

-- 4. Automatically update updated_at for farms
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_farms_updated_at
    BEFORE UPDATE ON farms
    FOR EACH ROW

-- 5. Auto-confirm new users (Bypass email verification for development)
-- NOTE: In production with a real SMTP provider, you may want to disable this.
CREATE OR REPLACE FUNCTION auto_confirm_user()
RETURNS TRIGGER AS $$
BEGIN
    NEW.email_confirmed_at = now();
    NEW.confirmed_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop if exists to avoid errors on reapplying
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
    BEFORE INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION auto_confirm_user();
    
