-- ============================================
-- Migration: 00002_create_profiles
-- Description: Cria tabela de profiles com tenant_id
-- Author: Dara (Data Engineer)
-- Date: 2026-01-30
-- Story: 1.1 - Autenticação Supabase + Multi-Tenant
-- ============================================

-- Profiles vinculados a auth.users E tenant
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  tenant_id UUID REFERENCES public.tenants(id) NOT NULL,
  
  -- User info
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  
  -- Role within tenant
  role TEXT DEFAULT 'nutritionist' CHECK (role IN ('nutritionist', 'admin', 'owner')),
  
  -- Audit fields
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_profiles_tenant ON public.profiles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- Comments
COMMENT ON TABLE public.profiles IS 'Perfis de usuários (nutricionistas) vinculados a tenants';
COMMENT ON COLUMN public.profiles.tenant_id IS 'Clínica/empresa a qual o usuário pertence';
COMMENT ON COLUMN public.profiles.role IS 'Função do usuário: nutritionist, admin, owner';

-- Trigger para updated_at
DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ============================================
-- Trigger: criar perfil automaticamente
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  default_tenant UUID;
BEGIN
  -- Busca tenant_id do metadata ou usa o tenant padrão (Nutrify)
  SELECT id INTO default_tenant 
  FROM public.tenants 
  WHERE slug = 'nutrify'
  LIMIT 1;
  
  INSERT INTO public.profiles (id, tenant_id, email, full_name)
  VALUES (
    NEW.id,
    COALESCE(
      (NEW.raw_user_meta_data->>'tenant_id')::UUID, 
      default_tenant
    ),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists (idempotent)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- RLS Policies
-- ============================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
    CREATE POLICY "Users can view own profile"
      ON public.profiles FOR SELECT
      USING (auth.uid() = id);

    DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
    CREATE POLICY "Users can update own profile"
      ON public.profiles FOR UPDATE
      USING (auth.uid() = id)
      WITH CHECK (auth.uid() = id);

    DROP POLICY IF EXISTS "Users can view same tenant profiles" ON public.profiles;
    CREATE POLICY "Users can view same tenant profiles"
      ON public.profiles FOR SELECT
      USING (
        tenant_id = (
          SELECT tenant_id 
          FROM public.profiles 
          WHERE id = auth.uid()
        )
      );
EXCEPTION
    WHEN undefined_object THEN null;
END $$;

-- Policy: Service role pode inserir (bypass RLS interno)
-- Não é necessário policy explícita pois SECURITY DEFINER no trigger faz bypass
