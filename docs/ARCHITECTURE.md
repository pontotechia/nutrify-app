# 📁 Estrutura Feature-First - Nutrify

**Versão:** 1.0  
**Data:** 30/01/2026  
**Status:** ✅ Implementada  

---

## 🎯 Filosofia

> **"Código monolítico funcional > Componentes fragmentados quebrados"**

A estrutura Feature-First prioriza:
1. **Velocidade de entrega** - Telas prontas rapidamente
2. **Fidelidade visual** - Pixel Perfect com design
3. **Manutenibilidade** - Código legível e navegável
4. **White Label** - Temas via CSS Variables

---

## 📂 Estrutura de Pastas

```
src/
├── app/                          # Next.js App Router
│   │
│   ├── (auth)/                   # Route Group: Autenticação
│   │   ├── login/
│   │   │   └── page.tsx          # Tela COMPLETA de login
│   │   ├── register/
│   │   │   └── page.tsx          # Tela COMPLETA de registro
│   │   └── forgot-password/
│   │       └── page.tsx          # Tela COMPLETA de recuperação
│   │
│   ├── (dashboard)/              # Route Group: Área logada
│   │   ├── layout.tsx            # Container mínimo (bg-color)
│   │   ├── dashboard/
│   │   │   └── page.tsx          # Dashboard COMPLETO (Sidebar + Header + Content)
│   │   ├── patients/
│   │   │   └── page.tsx          # Pacientes COMPLETO
│   │   ├── appointments/
│   │   │   └── page.tsx          # Agenda COMPLETO
│   │   └── meal-plans/
│   │       └── page.tsx          # Planos alimentares COMPLETO
│   │
│   ├── auth/                     # API Routes de autenticação
│   │   └── actions.ts            # Server Actions (signIn, signUp, signOut)
│   │
│   ├── globals.css               # CSS Variables para White Label
│   ├── layout.tsx                # Root Layout
│   └── page.tsx                  # Landing Page
│
├── shared/                       # Componentes REALMENTE reutilizáveis
│   ├── ui/                       # UI Components (só se usado em 3+ lugares)
│   │   └── Logo.tsx              # Exemplo: usado em login, register, dashboard
│   └── hooks/                    # Custom Hooks
│       └── useAuth.ts            # Exemplo: hook de autenticação
│
├── lib/                          # Bibliotecas e configurações
│   └── supabase/                 # Cliente Supabase
│       ├── client.ts
│       └── server.ts
│
├── styles/                       # Estilos globais
│   └── reset.css                 # CSS Reset
│
├── types/                        # TypeScript types
│   └── supabase.ts               # Types do Supabase
│
└── middleware.ts                 # Next.js Middleware
```

---

## 📋 Regras de Ouro

### ✅ FAÇA

| Regra | Exemplo |
|-------|---------|
| Telas completas em `page.tsx` | Sidebar + Header + Content no mesmo arquivo |
| Sub-componentes inline | `function NavItem()` no final do arquivo |
| Tailwind Utility Classes | `className="flex items-center gap-3"` |
| CSS Variables para temas | `var(--primary)`, `var(--background)` |

### ❌ NÃO FAÇA

| Regra | Por quê |
|-------|---------|
| Pastas atoms/molecules/organisms | Complexidade desnecessária |
| Arquivo separado para cada botão | Fragmentação excessiva |
| CSS Modules por componente | Dificulta temas White Label |
| Importar componente usado 1x | Inline é mais simples |

---

## 🎨 White Label (CSS Variables)

### Arquivo: `globals.css`

```css
:root {
  /* Cores Primárias */
  --primary: #10B981;
  --primary-dark: #059669;
  --primary-light: #D1FAE5;
  
  /* Backgrounds */
  --background: #F8FAFC;
  --surface: #FFFFFF;
  
  /* Textos */
  --text-primary: #171717;
  --text-secondary: #737373;
  
  /* Bordas */
  --border: #E5E5E5;
}

/* Dark Mode */
.dark {
  --background: #111827;
  --surface: #1F2937;
  --text-primary: #F9FAFB;
  --text-secondary: #9CA3AF;
  --border: #374151;
}
```

### Uso em Componentes

```tsx
// ✅ Correto - Usa variáveis
<div style={{ backgroundColor: 'var(--primary)' }}>

// ✅ Correto - Tailwind com variáveis customizadas
<div className="bg-[var(--primary)]">

// ❌ Evitar - Cor hardcoded
<div style={{ backgroundColor: '#10B981' }}>
```

---

## 📄 Padrão de Arquivo page.tsx

```tsx
'use client';

import React from 'react';
import { Icon1, Icon2 } from 'lucide-react';

export default function PageName() {
  // === ESTADOS ===
  const [state, setState] = useState();

  // === HANDLERS ===
  const handleAction = () => {};

  // === RENDER ===
  return (
    <div className="flex h-screen">
      
      {/* === SIDEBAR === */}
      <aside className="w-64 bg-[#171717]">
        {/* Conteúdo da sidebar */}
      </aside>

      {/* === ÁREA PRINCIPAL === */}
      <main className="flex-1 ml-64">
        
        {/* === HEADER === */}
        <header className="h-20 bg-white">
          {/* Conteúdo do header */}
        </header>

        {/* === CONTEÚDO === */}
        <div className="p-8">
          {/* Conteúdo da página */}
        </div>
      </main>
    </div>
  );
}

// === SUB-COMPONENTES (INLINE) ===

function NavItem({ icon, label }: { icon: any; label: string }) {
  return (
    <button className="flex items-center gap-3 px-4 py-3">
      {icon}
      <span>{label}</span>
    </button>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white p-6 rounded-xl">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}
```

---

## 🔄 Quando Extrair para shared/

Extraia um componente para `shared/ui/` APENAS se:

| Critério | Threshold |
|----------|-----------|
| Usado em múltiplas páginas | 3+ lugares |
| Lógica complexa | 50+ linhas |
| Props configuráveis | 5+ variantes |
| Requisito do designer | Componente de design system |

### Exemplo de Extração

```tsx
// shared/ui/Logo.tsx
export function Logo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 24, md: 32, lg: 48 };
  return (
    <div className="flex items-center gap-2">
      <LayoutDashboard size={sizes[size]} />
      <span className="font-bold">Nutrify</span>
    </div>
  );
}
```

---

## 📅 Histórico

| Data | Ação | Por |
|------|------|-----|
| 30/01/2026 | Estrutura criada | @dev (Dex) |
| 30/01/2026 | Atomic Design removido | STORY-001 |

---

**Estrutura aprovada e implementada.** ✅
