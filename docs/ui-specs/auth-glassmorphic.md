# 📋 UI Specification: Autenticação Glassmorphic

> **Documento de Especificação de UI** para implementação pelo @dev (Dex)  
> **Criado por:** Uma (UX/UI Designer)  
> **Design System:** Modern Edge v2.0  
> **Última atualização:** 2026-01-30

---

## ⚠️ REGRA OBRIGATÓRIA PARA IMPLEMENTAÇÃO

Este documento é a **FONTE DA VERDADE** para implementação das telas de autenticação.
O desenvolvedor (@dev) **DEVE** seguir estas especificações **EXATAMENTE** como descritas.

**Referência visual obrigatória:**
- 📁 `inspiration/stitch_patient_electronic_health_record/glassmorphic_login_&_wizard_register/screen.png`

---

## 🎨 Conceito: Glassmorphic Dark

Uma interface de autenticação **premium e futurista** com:
- Fundo escuro com orbs decorativas
- Card central com efeito de vidro (blur)
- Inputs translúcidos
- Acentos em Emerald Green (#19e6b3)

---

## 🎨 Design Tokens Específicos

```css
/* Background */
--auth-bg: #11211d;
--auth-bg-gradient-start: #0b1412;
--auth-bg-gradient-end: #0b1412;

/* Glass Panel */
--glass-bg: rgba(17, 34, 30, 0.6);
--glass-blur: 20px;
--glass-border: rgba(255, 255, 255, 0.1);
--glass-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);

/* Inputs */
--input-bg: rgba(255, 255, 255, 0.03);
--input-border: rgba(255, 255, 255, 0.2);
--input-border-focus: #19e6b3;
--input-bg-focus: rgba(25, 230, 179, 0.05);
--input-glow: 0 0 15px rgba(25, 230, 179, 0.2);

/* Text */
--text-primary: #ffffff;
--text-secondary: #9ca3af;
--text-muted: #6b7280;

/* Primary */
--primary: #19e6b3;
--primary-hover: #3bfbd1;
--primary-glow: 0 0 15px rgba(25, 230, 179, 0.3);
```

---

## 🖼️ Estrutura da Tela

### Background

```css
.auth-background {
  /* Base */
  background-color: #11211d;
  
  /* Gradient Overlay */
  background: linear-gradient(
    135deg,
    #0b1412 0%,
    rgba(17, 34, 30, 0.9) 50%,
    #0b1412 100%
  );
  
  /* Orbs decorativas */
  /* Orb 1: Top-left */
  .orb-1 {
    position: absolute;
    top: -10%;
    left: -5%;
    width: 384px;
    height: 384px;
    background: rgba(25, 230, 179, 0.2);
    border-radius: 9999px;
    filter: blur(100px);
  }
  
  /* Orb 2: Bottom-right */
  .orb-2 {
    position: absolute;
    bottom: -10%;
    right: -5%;
    width: 500px;
    height: 500px;
    background: rgba(25, 230, 179, 0.1);
    border-radius: 9999px;
    filter: blur(120px);
  }
}
```

### Card Central (Glass Panel)

```css
.glass-card {
  max-width: 520px;
  background: rgba(17, 34, 30, 0.6);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
  padding: 40px;
}
```

---

## 📱 Componentes

### Header (Logo + Tagline)

```
- Container: flex-col items-center mb-8
- Logo:
  - Icon SVG: 32x32px, color: #19e6b3
  - Nome: "Nutrify" (text-2xl font-bold text-white)
  - Gap: 12px
- Tagline:
  - Texto: "PRECISION NUTRITION PLATFORM"
  - Style: text-sm text-gray-400 uppercase tracking-wide font-medium
```

### Auth Toggle (Segmented Buttons)

```
- Container: bg-black/20 p-1 rounded-xl flex
- Botão Inativo:
  - py-2.5 rounded-lg
  - text-sm font-medium text-gray-400
  - hover: text-gray-200
- Botão Ativo:
  - bg-primary text-background-dark
  - font-bold
  - shadow: 0 0 10px #19e6b3
```

### Wizard Progress (3 Steps)

```
- Container: flex items-center justify-between mb-8
- Connecting Line: absolute h-[2px] bg-white/10 (behind steps)

- Step Ativo:
  - Circle: size-8 bg-primary text-background-dark font-bold
  - Shadow: 0 0 10px #19e6b3
  - Label: text-[10px] text-primary uppercase font-bold

- Step Inativo:
  - Circle: size-8 bg-background-dark border border-white/20 text-gray-500
  - hover: border-primary/50
  - Label: text-[10px] text-gray-500 uppercase

- Steps:
  1. PERSONAL (Nome, Email, Senha)
  2. PRO (CRN, Especialidade)
  3. BRAND (Logo, Cores - White Label)
```

### Glass Input

```
- Container: space-y-1.5
- Label:
  - text-xs font-semibold text-gray-300
  - uppercase tracking-wide
  - margin-left: 4px

- Input Wrapper: relative group
- Icon:
  - Material Symbols Outlined, 20px
  - position: absolute left-3 top-1/2 -translate-y-1/2
  - color: text-gray-400
  - group-focus-within: text-primary

- Input:
  - width: 100%
  - height: py-3 (48px)
  - padding: pl-10 pr-4 (com ícone esquerdo)
  - background: rgba(255, 255, 255, 0.03)
  - border: 1px solid rgba(255, 255, 255, 0.2)
  - border-radius: rounded-lg (8px)
  - color: text-white
  - placeholder: text-gray-500

- Focus State:
  - background: rgba(25, 230, 179, 0.05)
  - border-color: #19e6b3
  - box-shadow: 0 0 15px rgba(25, 230, 179, 0.2)
```

### Campos do Formulário

| Campo | Ícone (Material Symbols) | Placeholder |
|-------|--------------------------|-------------|
| Full Name | `person` | "Dr. Sarah Mitchell" |
| Work Email | `mail` | "sarah@clinic.com" |
| Create Password | `lock` | "••••••••" |
| CRN (Pro step) | `badge` | "00000/P" |

### Password Input (especial)

```
- Mesmo estilo do glass-input
- Botão toggle visibility: posição right-3
  - Icon: visibility_off / visibility
  - color: text-gray-500 hover:text-white
```

### Custom Checkbox

```
- Container: flex items-center gap-3
- Checkbox box:
  - size-5 rounded
  - border border-gray-600
  - bg-white/5
  - hover: border-primary/50
- Checked state:
  - bg-primary border-primary
  - Checkmark: SVG tick, text-background-dark

- Label:
  - text-sm text-gray-400
  - Link: text-primary hover:underline
```

### Action Buttons

```
- Container: flex items-center gap-4 mt-8 pt-4 border-t border-white/10

- Back Button:
  - flex-1 py-3 px-4 rounded-lg
  - bg-white/5 text-gray-400 font-bold
  - hover: bg-white/10 text-white

- Primary Button (Next Step / Login):
  - flex-[2] py-3 px-4 rounded-lg
  - bg-primary text-background-dark font-bold
  - hover: bg-[#3bfbd1] shadow-glow
  - Icon: arrow_forward (Material Symbols), tamanho lg
  - Texto: "Next Step →" ou "Log In →"
```

### Footer

```
- margin-top: 24px
- text-center
- Texto: "Trusted by 5,000+ Nutritionists worldwide"
- Style: text-xs text-gray-500
```

---

## 📐 Layout Responsivo

| Breakpoint | Card Width | Padding |
|------------|------------|---------|
| **Mobile (< 640px)** | 100% - 32px | 24px |
| **Tablet (640px+)** | 520px | 40px |
| **Desktop** | 520px | 40px |

---

## 🔄 Estados da Tela

### 1. Login Mode

```
- Toggle: "Log In" ativo
- Wizard: Escondido
- Campos: Email, Password
- Checkbox: "Remember me"
- Botão: "Log In →"
- Link footer: "Don't have an account? Register"
```

### 2. Register Mode (Step 1 - Personal)

```
- Toggle: "Register" ativo
- Wizard: Step 1 ativo
- Campos: Full Name, Work Email, Create Password
- Checkbox: "I agree to Terms of Service"
- Botões: Back (disabled ou hidden), "Next Step →"
```

### 3. Register Mode (Step 2 - Pro)

```
- Wizard: Step 2 ativo
- Campos: CRN, Specialty, Years of Experience
- Botões: "Back", "Next Step →"
```

### 4. Register Mode (Step 3 - Brand)

```
- Wizard: Step 3 ativo
- Campos: Clinic Name, Upload Logo, Select Primary Color
- Botões: "Back", "Complete Registration"
```

---

## ♿ Acessibilidade

- [ ] Labels associados aos inputs via `htmlFor`
- [ ] `aria-invalid` em campos com erro
- [ ] Focus visible com glow effect
- [ ] Contraste WCAG AA (texto branco em dark bg)
- [ ] Keyboard navigation (Tab order)
- [ ] Role="progressbar" no wizard

---

## 📁 Arquivos de Referência

```
inspiration/stitch_patient_electronic_health_record/
└── glassmorphic_login_&_wizard_register/
    ├── screen.png      ← Screenshot do design
    └── code.html       ← Código HTML/Tailwind completo
```

---

## 🚀 Prioridade de Implementação

1. **Login Page** - Glassmorphic básico sem wizard
2. **Register Step 1** - Com wizard progress
3. **Register Steps 2-3** - Completar wizard
4. **Forgot Password** - Mesmo estilo glass

---

*— Uma, desenhando com empatia* 💝
