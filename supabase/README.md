# Nutrify Database Schema

## Overview
Schema Multi-Tenant para plataforma SaaS de nutricionistas.

## Tables

### `tenants`
Clínicas/empresas White Label.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| name | TEXT | Nome da clínica |
| slug | TEXT | URL-friendly identifier |
| subdomain | TEXT | Subdomínio customizado |
| primary_color | TEXT | Cor primária (hex) |
| secondary_color | TEXT | Cor secundária (hex) |
| logo_url | TEXT | URL do logo |
| settings | JSONB | Configurações extras |
| created_at | TIMESTAMPTZ | Data criação |
| updated_at | TIMESTAMPTZ | Data atualização |

### `profiles`
Usuários (nutricionistas) vinculados a tenants.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | FK → auth.users |
| tenant_id | UUID | FK → tenants |
| email | TEXT | Email do usuário |
| full_name | TEXT | Nome completo |
| avatar_url | TEXT | URL do avatar |
| phone | TEXT | Telefone |
| role | TEXT | nutritionist, admin, owner |
| created_at | TIMESTAMPTZ | Data criação |
| updated_at | TIMESTAMPTZ | Data atualização |

## RLS Policies

| Table | Policy | Description |
|-------|--------|-------------|
| profiles | Users can view own profile | SELECT próprio perfil |
| profiles | Users can update own profile | UPDATE próprio perfil |
| profiles | Users can view same tenant | SELECT perfis do mesmo tenant |

## Triggers

| Trigger | Table | Function | Description |
|---------|-------|----------|-------------|
| on_auth_user_created | auth.users | handle_new_user() | Cria perfil automaticamente |
| set_tenants_updated_at | tenants | handle_updated_at() | Atualiza updated_at |
| set_profiles_updated_at | profiles | handle_updated_at() | Atualiza updated_at |
