-- ============================================
-- Seed Data: Dados iniciais para desenvolvimento
-- Author: Dara (Data Engineer)
-- Date: 2026-01-30
-- ============================================

-- Tenants de exemplo para White Label
INSERT INTO public.tenants (name, slug, subdomain, primary_color, secondary_color) 
VALUES 
  ('Clínica Saúde', 'clinica-saude', 'clinicasaude', '#8B5CF6', '#A855F7'),
  ('VidaNutri', 'vidanutri', 'vidanutri', '#F59E0B', '#D97706'),
  ('NutriCare', 'nutricare', 'nutricare', '#06B6D4', '#0891B2')
ON CONFLICT (slug) DO NOTHING;
