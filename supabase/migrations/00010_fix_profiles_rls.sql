-- ============================================
-- Migration: 00010_fix_profiles_rls
-- Description: Corrige recursão infinita na policy RLS de profiles
-- Author: Dex (Dev)
-- Date: 2026-02-03
-- ============================================

-- Função auxiliar para obter o tenant_id do usuário atual
-- SECURITY DEFINER permite que ela ignore o RLS ao acessar a tabela profiles
CREATE OR REPLACE FUNCTION public.get_my_tenant_id()
RETURNS UUID AS $$
  SELECT tenant_id FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Recria a policy problemática usando a função segura
DROP POLICY IF EXISTS "Users can view same tenant profiles" ON public.profiles;

CREATE POLICY "Users can view same tenant profiles"
  ON public.profiles FOR SELECT
  USING (
    tenant_id = public.get_my_tenant_id()
  );

-- Comentário explicativo
COMMENT ON FUNCTION public.get_my_tenant_id IS 'Retorna o tenant_id do usuário atual, ignorando RLS para evitar recursão infinita.';
