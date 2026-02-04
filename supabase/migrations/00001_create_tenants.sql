-- ============================================
-- Migration: 00001_create_tenants
-- Description: Cria tabela de tenants (clínicas White Label)
-- Author: Dara (Data Engineer)
-- Date: 2026-01-30
-- Story: 1.1 - Autenticação Supabase + Multi-Tenant
-- ============================================

-- Tenants (Clínicas White Label)
CREATE TABLE IF NOT EXISTS public.tenants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  subdomain TEXT UNIQUE,
  
  -- Branding (White Label)
  primary_color TEXT DEFAULT '#10B981',
  secondary_color TEXT DEFAULT '#3B82F6',
  logo_url TEXT,
  
  -- Settings
  settings JSONB DEFAULT '{}',
  
  -- Audit fields
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_tenants_slug ON public.tenants(slug);
CREATE INDEX IF NOT EXISTS idx_tenants_subdomain ON public.tenants(subdomain);

-- Comments
COMMENT ON TABLE public.tenants IS 'Clínicas/empresas que usam o Nutrify (White Label)';
COMMENT ON COLUMN public.tenants.slug IS 'Identificador único para URLs (ex: clinica-saude)';
COMMENT ON COLUMN public.tenants.subdomain IS 'Subdomínio customizado (ex: clinicasaude.nutrify.app)';
COMMENT ON COLUMN public.tenants.settings IS 'Configurações específicas do tenant em JSON';

-- Trigger para updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_tenants_updated_at ON public.tenants;
CREATE TRIGGER set_tenants_updated_at
  BEFORE UPDATE ON public.tenants
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Tenant padrão (Nutrify)
INSERT INTO public.tenants (name, slug, subdomain, primary_color, secondary_color) 
VALUES ('Nutrify', 'nutrify', 'app', '#10B981', '#3B82F6')
ON CONFLICT (slug) DO NOTHING;

-- RLS não necessário para tenants (gerenciado por admins)
-- Acesso controlado via service_role
