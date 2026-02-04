-- ============================================
-- Migration: 00009_create_logos_bucket
-- Description: Cria bucket para logos de tenants
-- Author: Dex (Dev)
-- Date: 2026-02-03
-- Story: 7.0 - White Label Foundation
-- ============================================

-- Nota: Em produção, o bucket deve ser criado via Dashboard do Supabase
-- ou usando a API de Storage. Este SQL é apenas para documentação.

-- O bucket 'logos' precisa ser criado manualmente:
-- 1. Acesse o Dashboard do Supabase
-- 2. Vá em Storage > Create a new bucket
-- 3. Nome: logos
-- 4. Marque "Public bucket" como true
-- 5. Clique em Save

-- Políticas de acesso (aplicar via Dashboard):
-- - Leitura pública (SELECT): anon, authenticated
-- - Escrita (INSERT/UPDATE): authenticated, com verificação de role

-- Políticas RLS sugeridas:

-- Policy para SELECT (leitura pública)
-- Nome: "Allow public read access"
-- Ação: SELECT
-- Roles: anon, authenticated
-- USING: true

-- Policy para INSERT (upload autenticado)
-- Nome: "Allow authenticated users to upload"
-- Ação: INSERT
-- Roles: authenticated
-- WITH CHECK: (bucket_id = 'logos')

-- Policy para UPDATE (atualização autenticada)
-- Nome: "Allow authenticated users to update"
-- Ação: UPDATE
-- Roles: authenticated
-- USING: (bucket_id = 'logos')

-- Policy para DELETE (deleção autenticada)
-- Nome: "Allow authenticated users to delete"
-- Ação: DELETE
-- Roles: authenticated
-- USING: (bucket_id = 'logos')

-- Comentário de referência para criação manual
COMMENT ON TABLE public.tenants IS 'Clínicas/empresas que usam o Nutrify (White Label). Campo logo_url armazena URL do bucket logos/';
