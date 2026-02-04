# 🎨 Modern Edge Design System - Nutrify

> **Design System Completo** para a plataforma Nutrify  
> **Criado por:** Uma (UX/UI Designer)  
> **Versão:** 2.0 - Modern Edge  
> **Última atualização:** 2026-01-30

---

## 🌟 Filosofia de Design

### Conceito: **Modern Edge**

Uma evolução do design médico tradicional para algo focado em **tecnologia, dados e sofisticação visual**. Este é um design **Fintech-meets-Healthtech** que transmite:

- **Confiança** através de interfaces limpas e profissionais
- **Modernidade** através de efeitos visuais como glassmorphism
- **Eficiência** através de dashboards focados em dados
- **Sofisticação** através de uma paleta dark + emerald elegante

---

## 🎨 Design Tokens

### Paleta de Cores

```css
:root {
  /* === CORES PRIMÁRIAS (Emerald Green) === */
  --color-primary: #19e6b3;
  --color-primary-hover: #3bfbd1;
  --color-primary-dark: #10B981;
  --color-primary-glow: rgba(25, 230, 179, 0.3);
  --color-primary-subtle: rgba(25, 230, 179, 0.1);

  /* === SUPERFÍCIES === */
  
  /* Sidebar: Dark Mode Puro */
  --color-sidebar-bg: #171717;
  --color-sidebar-text: #ffffff;
  --color-sidebar-text-muted: #9ca3af;
  --color-sidebar-hover: rgba(255, 255, 255, 0.05);
  --color-sidebar-active: rgba(25, 230, 179, 0.1);

  /* Background Principal: Off-white Azulado */
  --color-content-bg: #F0F2F5;
  
  /* Cards: Branco Puro */
  --color-card-bg: #FFFFFF;
  --color-card-border: #E5E5E5;
  --color-card-shadow: rgba(0, 0, 0, 0.04);

  /* === AUTH GLASSMORPHIC (Dark Theme) === */
  --color-auth-bg: #11211d;
  --color-auth-glass: rgba(17, 34, 30, 0.6);
  --color-auth-glass-border: rgba(255, 255, 255, 0.1);
  --color-auth-input-bg: rgba(255, 255, 255, 0.03);
  --color-auth-input-border: rgba(255, 255, 255, 0.2);

  /* === TEXTO === */
  --color-text-primary: #0f172a;
  --color-text-secondary: #64748b;
  --color-text-muted: #9ca3af;
  --color-text-inverse: #ffffff;

  /* === SEMÂNTICAS === */
  --color-success: #10b981;
  --color-warning: #f59e0b;
  --color-danger: #ef4444;
  --color-info: #3b82f6;

  /* === CATEGORIAS (para ícones/badges) === */
  --color-blue: #3b82f6;
  --color-purple: #8b5cf6;
  --color-orange: #f59e0b;
  --color-emerald: #10b981;
  --color-red: #ef4444;
}
```

### Tipografia

```css
:root {
  /* Fonte Principal */
  --font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  
  /* Escalas */
  --text-xs: 0.75rem;      /* 12px */
  --text-sm: 0.875rem;     /* 14px */
  --text-base: 1rem;       /* 16px */
  --text-lg: 1.125rem;     /* 18px */
  --text-xl: 1.25rem;      /* 20px */
  --text-2xl: 1.5rem;      /* 24px */
  --text-3xl: 1.875rem;    /* 30px */
  --text-4xl: 2.25rem;     /* 36px */
  --text-5xl: 3rem;        /* 48px */

  /* Pesos */
  --font-normal: 400;
  --font-medium: 500;
  --font-semibold: 600;
  --font-bold: 700;

  /* Letter Spacing */
  --tracking-tight: -0.02em;   /* Headers tech-style */
  --tracking-tighter: -0.05em;
  --tracking-wide: 0.1em;      /* Labels uppercase */

  /* Line Height */
  --leading-tight: 1.25;
  --leading-normal: 1.5;
  --leading-relaxed: 1.625;
}
```

### Border Radius

```css
:root {
  --radius-sm: 0.25rem;   /* 4px */
  --radius-md: 0.5rem;    /* 8px */
  --radius-lg: 1rem;      /* 16px - Cards */
  --radius-xl: 1.5rem;    /* 24px */
  --radius-2xl: 2rem;     /* 32px */
  --radius-full: 9999px;  /* Pills/Avatars */
}
```

### Sombras

```css
:root {
  /* Soft Elevation (Cards) */
  --shadow-soft: 0 8px 30px rgba(0, 0, 0, 0.04);
  --shadow-card: 0 2px 15px rgba(0, 0, 0, 0.04);
  
  /* Glass Effect */
  --shadow-glass: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
  
  /* Glow Effect */
  --shadow-glow: 0 0 15px rgba(25, 230, 179, 0.3);
  --shadow-glow-lg: 0 0 30px rgba(25, 230, 179, 0.4);
  
  /* FAB */
  --shadow-fab: 0 10px 25px rgba(25, 230, 179, 0.4);
}
```

---

## 🪟 Efeitos Visuais

### Glassmorphism

Aplicar em: modais, barras de navegação secundárias, elementos flutuantes, telas de autenticação.

```css
.glass-panel {
  background: rgba(17, 34, 30, 0.6);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.glass-header {
  background: rgba(240, 242, 245, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.glass-input {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
}

.glass-input:focus {
  background: rgba(25, 230, 179, 0.05);
  border-color: #19e6b3;
  box-shadow: 0 0 15px rgba(25, 230, 179, 0.2);
}
```

### Gradientes

Uso em indicadores de tendência (crescimento/saúde):

```css
/* Emerald to Teal - Crescimento positivo */
.gradient-growth {
  background: linear-gradient(135deg, #19e6b3 0%, #14b8a6 100%);
}

/* Decorative Blobs */
.gradient-blob-primary {
  background: linear-gradient(135deg, rgba(25, 230, 179, 0.2) 0%, rgba(20, 184, 166, 0.2) 100%);
  filter: blur(40px);
}

/* Badge gradient */
.gradient-badge {
  background: linear-gradient(135deg, var(--color-primary) 0%, #14b8a6 100%);
}
```

---

## 📐 Arquitetura de Telas

### 1. Dashboard Modern Edge

| Elemento | Especificação |
|----------|---------------|
| **Sidebar** | Fixa à esquerda, Dark Mode (#171717), width: 288px (72 collapsed) |
| **Header** | Sticky, Glass effect (blur 12px), height: 80px |
| **Content** | Background #F0F2F5, padding: 40px |
| **Cards** | White, border-radius: 16px, shadow-soft, ring-1 ring-gray-900/5 |
| **FAB** | Fixed bottom-right, bg-primary, shadow-fab, size: 56px |

#### Elementos do Dashboard:
- ✅ Sidebar dark com navegação ativa em primary
- ✅ Header transparente com blur
- ✅ Cards de métricas com sparklines e indicadores de tendência
- ✅ Floating Action Button para 'Nova Consulta'
- ✅ Profile snippet no footer da sidebar

### 2. Autenticação Glassmorphic

| Elemento | Especificação |
|----------|---------------|
| **Background** | Dark (#11211d) com orbs decorativas blur |
| **Card Central** | Glass panel, max-width: 520px, blur: 20px |
| **Toggle** | Segmented buttons (Login/Register) |
| **Wizard** | 3 steps com indicadores de progresso |
| **Inputs** | Glass-input com ícones, border branco translúcido |
| **Botões** | Primary com glow effect |

#### Wizard Registration Steps:
1. **Personal** - Nome, Email, Senha
2. **Pro** - CRN, Especialidade
3. **Brand** - Logo, Cores (White Label)

### 3. EHR Minimalista (Prontuário)

| Elemento | Especificação |
|----------|---------------|
| **Layout** | Header + Sidebar interna (navegação vertical) + Content |
| **Navegação** | Vertical left-side: Overview, Biometrics, Nutrition Plan, etc. |
| **Content** | Foco em leitura sequencial, cards de métricas (Progress Tiles) |
| **Charts** | Line charts para tendências de peso, progress bars para metas |

### 4. Diet Builder Split-Screen (50/50)

| Elemento | Especificação |
|----------|---------------|
| **Lado Esquerdo** | Lista de refeições, fundo dark (#171717), food cards limpos |
| **Lado Direito** | Painel de Inteligência Nutricional, fundo dark |
| **Gráficos** | Radar (macros), Donut (calorias), indicadores de carga glicêmica |
| **Headers** | Badge tags (High Fiber, Keto, Omega-3) |

### 5. Visual Analytics Assessment

| Elemento | Especificação |
|----------|---------------|
| **Layout** | Header + Main content + Sidebar form |
| **Photos** | Before/After slider com timeline |
| **Metrics** | Cards com sparklines (Body Fat, Muscle Mass, Hydration) |
| **Form** | Sidebar com inputs para novo registro |

### 6. Brand Architect Panel (White Label)

| Elemento | Especificação |
|----------|---------------|
| **Layout** | 3 colunas: Sidebar + Components + Preview + Properties |
| **Preview** | iPhone mockup central |
| **Components** | Drag & drop widgets |
| **Properties** | Color pickers, typography, corner radius sliders |

---

## 🧩 Componentes

### Atoms

| Componente | Descrição |
|------------|-----------|
| `Button` | Primary, Secondary, Ghost, Danger |
| `Input` | Default, Glass (auth), com ícone esquerdo |
| `Badge` | Status (Confirmed, Virtual, Pending), Trend (+12%, -2%) |
| `Avatar` | Circular, com ring e shadow |
| `Icon` | Material Symbols Outlined |
| `Toggle` | Segmented (Login/Register) |

### Molecules

| Componente | Descrição |
|------------|-----------|
| `StatCard` | Ícone + Label + Valor + Trend badge + Gradient blob |
| `NavItem` | Ícone + Label, estados active/hover |
| `ListItem` | Avatar + Info + Badge (agenda items) |
| `ProgressStep` | Circle + Label (wizard) |
| `GlassInput` | Label + Input glassmorphic + Ícone |
| `ActivityItem` | Timeline dot + Content + Timestamp |

### Organisms

| Componente | Descrição |
|------------|-----------|
| `Sidebar` | Brand + Nav + UserProfile |
| `Header` | Title + Search + Actions |
| `AgendaList` | Title + ListItems |
| `ActivityFeed` | Title + Timeline |
| `AuthCard` | Glass panel + Toggle + Form |
| `WizardProgress` | Steps horizontais conectados |

---

## 📱 Responsividade

| Breakpoint | Sidebar | Layout |
|------------|---------|--------|
| **Mobile (< 768px)** | Hidden (hamburger) | Single column |
| **Tablet (768px-1024px)** | Collapsed (icons only) | 2 columns |
| **Desktop (> 1024px)** | Full (288px) | 3 columns |

---

## ⚡ Micro-Interações

```css
/* Hover lift em cards */
.card-hover:hover {
  transform: translateY(-4px);
  transition: transform 0.2s ease;
}

/* FAB rotation */
.fab:hover .fab-icon {
  transform: rotate(90deg);
}

/* Glow pulse em elementos ativos */
@keyframes glow-pulse {
  0%, 100% { box-shadow: 0 0 15px rgba(25, 230, 179, 0.3); }
  50% { box-shadow: 0 0 25px rgba(25, 230, 179, 0.5); }
}

/* Input focus glow */
.input-focus:focus {
  box-shadow: 0 0 15px rgba(25, 230, 179, 0.2);
  border-color: #19e6b3;
}
```

---

## 🏷️ White Label

### Variáveis CSS para Personalização

```css
/* Cores customizáveis por cliente */
--brand-primary: var(--color-primary);     /* Cor principal da marca */
--brand-primary-hover: var(--color-primary-hover);
--brand-primary-glow: var(--color-primary-glow);

/* Estrutura fixa (não muda) */
--structure-radius: 16px;        /* Border radius dos cards */
--structure-shadow: var(--shadow-soft);
--structure-sidebar-width: 288px;
```

### Elementos Personalizáveis:
- ✅ Logo (SVG ou imagem)
- ✅ Cor primária (atualiza todo o sistema)
- ✅ Nome da plataforma
- ✅ Favicon

### Elementos Fixos (Consistência):
- ❌ Border radius (16px)
- ❌ Profundidade/sombras
- ❌ Tipografia (Inter)
- ❌ Layout/estrutura das telas

---

## 📁 Arquivos de Referência

```
inspiration/stitch_patient_electronic_health_record/
├── modern_edge_dashboard/           ← Dashboard principal
│   ├── screen.png
│   └── code.html
├── glassmorphic_login_&_wizard_register/  ← Autenticação
│   ├── screen.png
│   └── code.html
├── minimalist_focused_ehr/          ← Prontuário eletrônico
│   ├── screen.png
│   └── code.html
├── intelligence-driven_diet_builder/ ← Prescritor split-screen
│   ├── screen.png
│   └── code.html
├── visual_analytics_assessment/      ← Análise visual
│   ├── screen.png
│   └── code.html
└── interactive_brand_architect_panel/ ← White label config
    ├── screen.png
    └── code.html
```

---

## ✅ Checklist de Validação

Antes de marcar como concluído, verificar:

- [ ] Sidebar dark (#171717) implementada
- [ ] Background off-white (#F0F2F5) aplicado
- [ ] Cards com border-radius 16px e sombras suaves
- [ ] Glassmorphism nas telas de auth
- [ ] Tipografia Inter com tracking tight em headers
- [ ] FAB com glow effect
- [ ] Responsive (mobile menu hamburger)
- [ ] White label: cores via variáveis CSS

---

*— Uma, desenhando com empatia* 💝
