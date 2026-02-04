# EPIC-WL001: White Label Foundation

## 📋 Metadados
| Campo | Valor |
|-------|-------|
| **ID** | EPIC-WL001 |
| **Nome** | White Label Foundation |
| **Prioridade** | 🔴 CRÍTICO - Bloqueante para efetivação |
| **Owner** | Jeferson Jr (Big Boss) |
| **PM** | Morgan |
| **Data Criação** | 2026-02-03 |
| **Prazo** | URGENTE - Imediato |

---

## 🎯 Objetivo de Negócio

Implementar a funcionalidade completa de White Label no Nutrify, permitindo que cada clínica/organização tenha sua própria identidade visual (logo, cores, nome) aplicada dinamicamente em toda a plataforma.

**Valor entregue:**
- Demonstrar que o Nutrify é uma plataforma SaaS multi-tenant real
- Cada clínica terá sua marca própria
- Prova de conceito para modelo de negócio B2B

---

## 📊 Estado Atual (AS-IS)

### ✅ O que já existe:
| Componente | Status | Localização |
|------------|--------|-------------|
| Tabela `tenants` | ✅ Criada | `supabase/migrations/00001_create_tenants.sql` |
| Campos de branding | ✅ Definidos | `primary_color`, `secondary_color`, `logo_url`, `name` |
| FK Profile → Tenant | ✅ Configurada | `profiles.tenant_id → tenants.id` |
| RLS Multi-tenant | ✅ Ativo | Isolamento por `nutritionist_id` |
| Tenants de seed | ✅ Disponíveis | Nutrify, Clínica Saúde, VidaNutri, NutriCare |
| ThemeProvider antigo | ⚠️ NÃO FUNCIONAL | `src/lib/ThemeProvider.tsx` - **ELIMINAR** |

### ❌ O que falta (TO-BE):
1. **ThemeProvider funcional** - criar do zero
2. **Action para buscar branding do tenant** - não existe
3. **Cores/Logo dinâmicos na UI** - hardcoded atualmente
4. **Painel Admin de Branding** - tela inexistente

---

## 🏗️ Arquitetura Técnica Proposta

### Fluxo de Dados:
```
[Login] → [Middleware/Layout busca tenant] → [ThemeProvider aplica CSS vars] → [UI renderiza com cores do tenant]
```

### Componentes necessários:

#### 1. Server Action: `getTenantBranding()`
```typescript
// src/app/(dashboard)/actions/tenant.ts
interface TenantBranding {
  id: string;
  name: string;
  slug: string;
  primaryColor: string;
  secondaryColor: string;
  logoUrl: string | null;
}
```

#### 2. ThemeProvider (NOVO - do zero)
```typescript
// src/providers/TenantThemeProvider.tsx
- Recebe branding do tenant via props
- Aplica CSS variables no :root
- Expõe hook useTenanTheme()
```

#### 3. CSS Variables padronizadas
```css
:root {
  --tenant-primary: #10B981;
  --tenant-primary-hover: #059669;
  --tenant-secondary: #3B82F6;
  --tenant-logo-url: url(...);
  /* etc */
}
```

#### 4. Atualização da Sidebar/Layout
- Logo dinâmico (imagem ou texto)
- Cores usando CSS variables
- Nome do tenant dinâmico

#### 5. Painel Admin `/settings/branding`
- Input: Nome da clínica
- Input: Upload de logo
- Color picker: Cor primária
- Color picker: Cor secundária
- Preview em tempo real
- Botão salvar

---

## 📝 Critérios de Aceite (Acceptance Criteria)

### AC1: Theme Provider Funcional
- [ ] ThemeProvider antigo (`src/lib/ThemeProvider.tsx`) removido
- [ ] Novo TenantThemeProvider criado em `src/providers/`
- [ ] CSS variables aplicadas dinamicamente no `:root`
- [ ] Hook `useTenantTheme()` disponível

### AC2: Busca de Branding
- [ ] Server action `getTenantBranding()` implementada
- [ ] Busca tenant via profile do usuário logado
- [ ] Retorna cores, logo e nome do tenant

### AC3: UI Dinâmica
- [ ] Sidebar exibe logo do tenant (imagem ou fallback texto)
- [ ] Sidebar exibe nome do tenant
- [ ] Cores primárias usam `var(--tenant-primary)`
- [ ] Ao logar como tenants diferentes, cores mudam

### AC4: Painel Admin
- [ ] Rota `/settings/branding` criada
- [ ] Layout/Design criado via Stitch (prompt da UMA)
- [ ] Formulário com: nome, logo, cor primária, cor secundária
- [ ] Upload de logo funcional (Supabase Storage)
- [ ] Salvar atualiza tabela `tenants`
- [ ] Preview em tempo real das cores

### AC5: Demonstração
- [ ] Possível demonstrar 2+ tenants com cores diferentes
- [ ] Mudança de branding reflete imediatamente na UI

---

## 🔢 Ordem de Implementação (Cronológica)

| # | Task | Dependência | Estimativa |
|---|------|-------------|------------|
| 1 | Remover ThemeProvider antigo | - | 15min |
| 2 | Criar Server Action `getTenantBranding()` | - | 30min |
| 3 | Criar TenantThemeProvider (novo) | Task 2 | 1h |
| 4 | Atualizar CSS com variables de tenant | Task 3 | 30min |
| 5 | Atualizar Sidebar (logo + nome dinâmicos) | Task 4 | 1h |
| 6 | Testar com múltiplos tenants | Task 5 | 30min |
| 7 | Criar prompt UX para painel admin (UMA) | - | 30min |
| 8 | Gerar layout no Stitch | Task 7 | 30min |
| 9 | Implementar página `/settings/branding` | Task 8 | 2h |
| 10 | Implementar upload de logo | Task 9 | 1h |
| 11 | Testar fluxo completo | Task 10 | 30min |

**Total estimado:** ~8-10h de desenvolvimento

---

## 📁 Arquivos Impactados

### Criar:
- `src/providers/TenantThemeProvider.tsx`
- `src/app/(dashboard)/actions/tenant.ts`
- `src/app/(dashboard)/settings/branding/page.tsx`
- `src/components/settings/BrandingForm.tsx`

### Modificar:
- `src/app/(dashboard)/layout.tsx` - integrar ThemeProvider + dados dinâmicos
- `src/app/globals.css` - adicionar CSS variables de tenant
- `src/types/database.ts` - adicionar helper types para Tenant

### Remover:
- `src/lib/ThemeProvider.tsx` - substituir pelo novo
- `src/lib/index.ts` - remover exports do antigo

---

## ⚠️ Riscos e Mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|-------|--------------|---------|-----------|
| Upload de logo sem Storage configurado | Média | Alto | Verificar config Supabase Storage |
| CSS variables não suportadas | Baixa | Médio | Fallback para cores padrão |
| Seed tenants não executados | Média | Alto | Verificar/executar seed antes de testar |

---

## 🔗 Dependências Externas

- **UMA (UX/UI)**: Criar prompt para design do painel admin
- **Stitch**: Gerar layout baseado no prompt
- **Supabase Storage**: Configurar bucket para logos

---

## 📌 Notas para o SM

1. Esta é uma **Story única** que cobre todo o escopo White Label foundation
2. Priorizar impacto visual (cores funcionando) antes do painel admin
3. O painel admin terá design criado externamente (Stitch)
4. Testar com tenants do seed: Clínica Saúde (roxo), VidaNutri (laranja)

---

**Criado por:** Morgan (PM)  
**Data:** 2026-02-03 14:26  
**Status:** ✅ Pronto para delegação ao SM
