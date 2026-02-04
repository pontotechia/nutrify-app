-- ============================================
-- Migration: 00011_fix_admin_role
-- Description: Garante que o usuário jreisjunior2019 seja owner para testes
-- Author: Dex (Dev)
-- Date: 2026-02-04
-- ============================================

UPDATE public.profiles
SET role = 'owner'
WHERE email = 'jreisjunior2019@gmail.com';
