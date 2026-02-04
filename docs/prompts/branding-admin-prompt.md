# Prompt: Painel de Branding (White Label)

> **Para usar no:** Stitch, v0.dev, Lovable, ou similar
> **Story:** 7.0 - White Label Foundation
> **Criado por:** Uma (UX-Design Expert)
> **Data:** 2026-02-03

---

## 🎯 Prompt Completo (Copiar abaixo)

```
Create a branding settings page for a SaaS platform focused on nutrition clinics. 
The page allows clinic owners to customize their brand identity (logo, colors, name).

## Page Title
"Personalização da Marca" with a subtitle "Configure a identidade visual da sua clínica"

## Layout
- Two-column layout on desktop (60% form, 40% preview)
- Single column on mobile (form above, preview below)
- Dark theme with glassmorphism cards

## Left Column - Form Section

### Card: "Identidade"
1. **Nome da Clínica** (required)
   - Text input with placeholder "Ex: Clínica Saúde Total"
   - Max 50 characters
   - Icon: Building or Store

2. **Logo da Clínica** (optional)
   - Drag and drop upload area
   - Accepts: PNG, JPG, SVG (max 500KB)
   - Shows image preview after upload
   - "Remove" button when logo exists
   - Placeholder text: "Arraste sua logo ou clique para selecionar"
   - Icon: Image or Upload

### Card: "Paleta de Cores"

3. **Cor Primária**
   - Label: "Cor Primária" with tooltip "Usada em botões, links e destaques"
   - Color swatches row (predefined options):
     - Emerald Green #10B981 (default, labeled "Nutrify")
     - Purple #8B5CF6 
     - Orange #F59E0B
     - Cyan #06B6D4
     - Pink #EC4899
     - Indigo #6366F1
   - Below swatches: "Cor personalizada:" with a color picker input
   - Selected color shows a subtle checkmark or ring

4. **Cor Secundária**
   - Same pattern as primary color
   - Label: "Cor Secundária" with tooltip "Usada em elementos secundários"
   - Swatches:
     - Blue #3B82F6 (default)
     - Purple Light #A855F7
     - Amber #D97706
     - Teal #0891B2
     - Rose #F43F5E
     - Violet #8B5CF6

### Actions Row
- **Save button**: "Salvar Alterações" - uses the selected primary color as background
- **Cancel button**: "Cancelar" - ghost/outline style
- Both buttons at bottom of form

## Right Column - Preview Section

### Card: "Pré-visualização"
A miniature representation of the sidebar showing:

1. **Top section (Logo area)**
   - If logo uploaded: Show the logo image (small, ~40px height)
   - If no logo: Show a colored circle with first letter of clinic name
   - Clinic name next to logo
   - Subtitle: "MODERN EDGE" in primary color

2. **Navigation items (3-4 items)**
   - "Dashboard" - shown as ACTIVE (with primary color indicator bar on left, text in primary color)
   - "Pacientes" - inactive state (gray text)
   - "Planos" - inactive state
   - "Configurações" - inactive state
   - Each with appropriate icon placeholder

3. **Colors should update in real-time** as user changes the color pickers

4. **Preview background**: Dark (#111827 or similar)

## Visual Style

### Overall Theme
- Background: Very dark (#0a0a0a or #030712)
- Cards: Dark with subtle glass effect (backdrop-blur, border with low opacity white)
- Border radius: Rounded (8-12px)
- Spacing: Generous padding (24-32px)

### Typography
- Headings: White, semi-bold
- Labels: Gray-300
- Placeholder text: Gray-500
- Font: Inter or system sans-serif

### Inputs
- Background: Dark (#1f2937 or similar)
- Border: Subtle gray (#374151)
- Focus: Border changes to primary color with glow
- Text: White

### Color Swatches
- Circular buttons (~32px diameter)
- Subtle ring on hover
- Checkmark or thicker ring when selected
- Tooltip with color name on hover

### Buttons
- Primary: Uses the selected primary color, white text
- Cancel: Ghost style, gray border, gray text
- Hover states with slight brightness increase

## Responsive Behavior
- Desktop (>1024px): Two columns side by side
- Tablet (768-1024px): Two columns, preview slightly smaller  
- Mobile (<768px): Single column, preview card below form, full width

## States to Consider
- Loading state for save button (spinner)
- Success toast: "Configurações salvas com sucesso!"
- Error toast: "Erro ao salvar. Tente novamente."
- Empty logo state vs uploaded logo state
- Unsaved changes indicator (optional dot near save button)

## Accessibility
- All interactive elements keyboard accessible
- Color contrast WCAG AA compliant
- Focus visible states
- Labels properly associated with inputs
- Alt text for logo preview

## Additional Notes
- This is a settings page within a dashboard, so assume it has a sidebar on the left (not shown in this component)
- The preview sidebar is a MINIATURE representation, not the actual sidebar
- Real-time preview is the key feature - colors should update instantly as user picks
- Portuguese language for all text (pt-BR)
```

---

## 🖼️ Referência Visual (ASCII)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  ← Configurações                                                            │
│                                                                             │
│  Personalização da Marca                                                    │
│  Configure a identidade visual da sua clínica                               │
│                                                                             │
│  ┌─────────────────────────────────┐  ┌─────────────────────────────────┐   │
│  │ 📋 Identidade                   │  │ 👁️ Pré-visualização             │   │
│  │                                 │  │                                 │   │
│  │ Nome da Clínica                 │  │  ┌─────────────────────────┐    │   │
│  │ ┌─────────────────────────────┐ │  │  │ 🟣 Clínica Saúde        │    │   │
│  │ │ Clínica Saúde               │ │  │  │    MODERN EDGE          │    │   │
│  │ └─────────────────────────────┘ │  │  ├─────────────────────────┤    │   │
│  │                                 │  │  │ ▌● Dashboard            │    │   │
│  │ Logo da Clínica                 │  │  │   ○ Pacientes           │    │   │
│  │ ┌─────────────────────────────┐ │  │  │   ○ Planos              │    │   │
│  │ │   📤                        │ │  │  │   ○ Configurações       │    │   │
│  │ │   Arraste ou clique         │ │  │  └─────────────────────────┘    │   │
│  │ └─────────────────────────────┘ │  │                                 │   │
│  └─────────────────────────────────┘  │  As cores atualizam em          │   │
│                                       │  tempo real!                    │   │
│  ┌─────────────────────────────────┐  └─────────────────────────────────┘   │
│  │ 🎨 Paleta de Cores              │                                        │
│  │                                 │                                        │
│  │ Cor Primária                    │                                        │
│  │ 🟢 🟣 🟠 🔵 🩷 🔷  + [____]     │                                        │
│  │ ✓                               │                                        │
│  │                                 │                                        │
│  │ Cor Secundária                  │                                        │
│  │ 🔵 🟣 🟡 🩵 🩷 🟣  + [____]     │                                        │
│  │                                 │                                        │
│  └─────────────────────────────────┘                                        │
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                                 │
│  │  Salvar Alterações │  │    Cancelar      │                                │
│  └──────────────────┘  └──────────────────┘                                 │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 📌 Checklist de Elementos

### Formulário
- [ ] Input: Nome da Clínica (required, max 50 chars)
- [ ] Upload: Logo (drag & drop, preview, remove)
- [ ] Swatches: Cor Primária (6 predefinidas + custom picker)
- [ ] Swatches: Cor Secundária (6 predefinidas + custom picker)
- [ ] Botão: Salvar Alterações
- [ ] Botão: Cancelar

### Preview
- [ ] Logo ou inicial em círculo colorido
- [ ] Nome da clínica
- [ ] Subtítulo com cor primária
- [ ] 4 itens de menu (1 ativo, 3 inativos)
- [ ] Indicador lateral de item ativo (cor primária)

### Estados
- [ ] Loading no botão salvar
- [ ] Toast de sucesso
- [ ] Toast de erro
- [ ] Preview atualiza em tempo real

---

## 🚀 Próximos Passos

1. **Copie o prompt** da seção acima
2. **Cole no Stitch** (ou v0.dev)
3. **Gere a UI**
4. **Salve o resultado** em `docs/ui-specs/branding-admin-layout.html`
5. **Volte aqui** para validação (Fase 3)

---

## 🔄 PROMPT DE CORREÇÃO v2 (Use este!)

> **Data:** 2026-02-03
> **Motivo:** Primeira versão faltou swatches e preview estava errado

### Copie o prompt abaixo e cole no Stitch:

```
I have an existing branding settings page that needs specific corrections. 
The current version is 70% good but missing key features.

## THEME: LIGHT MODE (IMPORTANT!)
- Keep the LIGHT THEME with white/light gray backgrounds
- Background: White (#ffffff) or very light gray (#f8fafc)
- Cards: White with subtle gray borders
- Text: Dark gray/black
- DO NOT use dark mode

## CRITICAL CHANGES NEEDED:

### 1. ADD COLOR SWATCHES (MUST HAVE)
For BOTH "Cor Primária" and "Cor Secundária", add a ROW OF 6 CIRCULAR SWATCHES.

**Layout for each color section:**
```
Cor Primária
🟢 🟣 🟠 🔵 🩷 🔷    ← 6 circular swatches (32px each)
 ✓                   ← checkmark or ring on selected

Personalizar: [color picker] #10B981
```

**Primary Color Swatches:**
1. Emerald #10B981 (default - label "Nutrify")
2. Purple #8B5CF6
3. Orange #F59E0B  
4. Cyan #06B6D4
5. Pink #EC4899
6. Indigo #6366F1

**Secondary Color Swatches:**
1. Blue #3B82F6 (default)
2. Purple Light #A855F7
3. Amber #D97706
4. Teal #0891B2
5. Rose #F43F5E
6. Violet #8B5CF6

**Swatch behavior:**
- Circular buttons, 32px diameter, with subtle shadow
- Ring or checkmark when selected
- Tooltip on hover with color name
- Below swatches: "Personalizar:" with native color picker input
- Use `<input type="color">` for the custom color option

### 2. CHANGE PREVIEW TO SIDEBAR ONLY (MUST HAVE)
Replace the current dashboard preview with a FOCUSED SIDEBAR preview.

**The preview should show ONLY a sidebar miniature:**
```
┌─────────────────────────────────┐
│ [🟢 or Logo] Clínica NutriLife  │  ← Logo/initial + name
│ MODERN EDGE                     │  ← Subtitle in PRIMARY color
├─────────────────────────────────┤
│ ▌● Dashboard                    │  ← PRIMARY color bar + text (active)
│   ○ Pacientes                   │  ← Gray text (inactive)
│   ○ Planos                      │  ← Gray text (inactive)  
│   ○ Configurações               │  ← Gray text (inactive)
└─────────────────────────────────┘
```

**Requirements:**
- Height: 300-350px (NOT 600px)
- Show only the sidebar navigation, NOT a full dashboard
- Active menu item has LEFT BORDER BAR in primary color
- Active menu item TEXT is in primary color
- Inactive items are gray
- Logo area shows uploaded image OR colored circle with first letter
- Colors update in real-time when swatches are clicked
- Dark background inside preview (#111827) to simulate actual sidebar

### 3. REMOVE TOP HEADER NAVIGATION
Remove the header with "Dashboard, Pacientes, Agenda, Financeiro, Configurações".
This page will be embedded in a layout that already has navigation.
Keep only the main content (title + form + preview).

### 4. ADD NATIVE COLOR PICKER
The pencil/colorize icon should open a native color picker.
Implementation:
```html
<input type="color" value="#1FF968" class="w-8 h-8 cursor-pointer" />
```

## KEEP THESE (they're good):
✅ Two-column layout (form 60%, preview 40%)
✅ "Identidade Visual" card with clinic name input
✅ Logo drag & drop upload area  
✅ "Paleta de Cores" card structure
✅ "Salvar Alterações" button (primary color)
✅ "Cancelar" button (ghost style)
✅ Fake browser chrome around preview (traffic lights, URL bar)
✅ "Pré-visualização ao vivo" badge
✅ Light mode colors (white background, light cards)
✅ Portuguese language (pt-BR)
✅ Responsive design

## FINAL RESULT SHOULD LOOK LIKE:

```
┌─────────────────────────────────────────────────────────────────────┐
│ White Label                                                         │
│ Personalize a aparência da plataforma...                           │
│                                                                     │
│ ┌─────────────────────────┐    ┌──────────────────────────────┐    │
│ │ 📋 Identidade Visual    │    │ ● ● ● nutrify.app/settings │    │
│ │                         │    ├──────────────────────────────┤    │
│ │ Nome: [___________]     │    │ ┌──────────────────────────┐ │    │
│ │ Logo: [drag & drop]     │    │ │ 🟢 Clínica NutriLife     │ │    │
│ └─────────────────────────┘    │ │ MODERN EDGE              │ │    │
│                                │ ├──────────────────────────┤ │    │
│ ┌─────────────────────────┐    │ │ ▌● Dashboard             │ │    │
│ │ 🎨 Paleta de Cores      │    │ │   ○ Pacientes            │ │    │
│ │                         │    │ │   ○ Planos               │ │    │
│ │ Cor Primária            │    │ │   ○ Configurações        │ │    │
│ │ 🟢🟣🟠🔵🩷🔷             │    │ └──────────────────────────┘ │    │
│ │  ✓                      │    │                              │    │
│ │ Personalizar: [🟢]#hex  │    │  [👁 Pré-visualização]      │    │
│ │                         │    └──────────────────────────────┘    │
│ │ Cor Secundária          │                                        │
│ │ 🔵🟣🟡🩵🩷🟣             │                                        │
│ │ ✓                       │                                        │
│ │ Personalizar: [🔵]#hex  │                                        │
│ └─────────────────────────┘                                        │
│                                                                     │
│            [Cancelar]  [💾 Salvar Alterações]                       │
└─────────────────────────────────────────────────────────────────────┘
```
```

---

## ✅ Checklist de Validação v2

Após gerar, verificar:

- [ ] **SWATCHES:** 6 cores circulares para Cor Primária
- [ ] **SWATCHES:** 6 cores circulares para Cor Secundária  
- [ ] **SWATCHES:** Indicador visual no swatch selecionado (checkmark/ring)
- [ ] **COLOR PICKER:** Input nativo `<input type="color">` para personalização
- [ ] **PREVIEW:** Mostra APENAS sidebar (não dashboard completo)
- [ ] **PREVIEW:** Tem logo/inicial + nome + "MODERN EDGE"
- [ ] **PREVIEW:** 4 itens de menu (1 ativo com barra colorida, 3 inativos)
- [ ] **PREVIEW:** Altura ~300-350px (não 600px)
- [ ] **THEME:** Fundo LIGHT MODE (branco/cinza claro)
- [ ] **LAYOUT:** Sem header de navegação no topo
- [ ] **BUTTONS:** Salvar e Cancelar presentes

---
