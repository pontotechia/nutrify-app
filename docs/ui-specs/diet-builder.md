# 📋 UI Specification: Intelligence-Driven Diet Builder

> **Documento de Especificação de UI** para implementação pelo @dev (Dex)  
> **Criado por:** Uma (UX/UI Designer)  
> **Design System:** Modern Edge v2.0  
> **Última atualização:** 2026-01-30

---

## ⚠️ REGRA OBRIGATÓRIA PARA IMPLEMENTAÇÃO

Este documento é a **FONTE DA VERDADE** para implementação do Prescritor de Dieta.
O desenvolvedor (@dev) **DEVE** seguir estas especificações **EXATAMENTE** como descritas.

**Referência visual obrigatória:**
- 📁 `inspiration/stitch_patient_electronic_health_record/intelligence-driven_diet_builder/screen.png`

---

## 🎨 Conceito: Split-Screen Builder

Uma interface de prescrição dietética dividida em duas áreas funcionais distintas para maximizar a eficiência e fornecer feedback em tempo real.

- **Lado Esquerdo:** Lista de refeições e alimentos (Clean Dark/Light mode dependendo da user preference, mas spec foca no **Dark Mode** para contraste com os dados).
- **Lado Direito:** Painel de Inteligência Nutricional fixo (Dados em tempo real).

**Nota de Design:** Embora o sistema geral use sidebar dark + content light, esta ferramenta específica (Diet Builder) usa um modo **Imersivo Dark (#11211d)** para foco total e visualização de dados vibrantes.

---

## 🏗️ Estrutura do Layout (Split 60/40)

```css
.diet-builder-layout {
  display: flex;
  height: calc(100vh - 80px); /* Menos header */
  background-color: #0d1615;
  color: white;
}
```

### 1. Meal Planner (Lado Esquerdo - 60%)

```css
.meal-planner-panel {
  flex: 3;
  padding: 32px;
  overflow-y: auto;
  border-right: 1px solid rgba(255, 255, 255, 0.1);
}
```

#### Seções de Refeição (Meal Cards)

**Header da Refeição:**
- Icon: Sun (Breakfast), Cloud (Lunch) - Amarelo/Laranja
- Title: "Breakfast" (h3 font-bold)
- Calories: "540 kcal" (text-sm text-gray-400)

**Food Item Card:**
- Background: #1a2c28
- Border radius: 12px
- Padding: 16px
- Layout: Flex row gap-4

**Elementos do Food Card:**
- **Image:** 64x64px rounded-lg object-cover
- **Info:**
  - Name: "Oatmeal with Blueberries" (font-bold)
  - Portion: "1 cup (cooked)" (text-green-400 text-sm)
  - Macros: Dots coloridos
    - 🔵 32g C (Blue)
    - 🟢 6g P (Green)
    - 🟣 3g F (Purple)
- **Badges (Tags):**
  - "High Fiber" (bg-white/10 text-xs)
  - "Vegan" (bg-green-500/20 text-green-400 text-xs)

**Add Food Button:**
- Width: 100%
- Style: Dashed border, bg-transparent hover:bg-white/5
- Text: "+ Add Food" center

### 2. Nutrition Intelligence (Lado Direito - 40%)

```css
.intelligence-panel {
  flex: 2;
  background-color: #0b1211;
  padding: 32px;
  overflow-y: auto;
}
```

**Header:**
- Icon: analytics (green)
- Title: "Nutrition Intelligence"
- Subtitle: "Real-time analysis of your current draft."
- Actions: Share, Download icons

#### Widgets de Dados

**1. Macro Donut Chart:**
- Grande gráfico de rosca central
- Valor central: "1,360 KCAL" (Grande, Clean)
- Segmentos:
  - Protein: 40% (Green #10b981)
  - Carbs: 30% (Blue #3b82f6)
  - Fat: 30% (Purple #8b5cf6)
- Legenda abaixo com gramas (135g, 102g, 45g)

**2. Protein Quality Radar:**
- Gráfico de radar hexagonal (verde sobre fundo escuro)
- Eixos: Leucine, Lysine, Valine, etc.
- Badge: "Complete" (Check verde)

**3. Glycemic Load Meter (Barra):**
- Barra horizontal gradiente (Verde -> Vermelho)
- Indicador (ponteiro) na posição atual
- Valor: "12 LOW" (text-right)

**4. Micronutrients List:**
- Lista clean com pontilhado separador
- Ex: "Vitamin D ....... 600 IU / 600"
- Warning: "Low Iron" (Amber text)

---

## 📱 Responsividade

| Breakpoint | Layout |
|------------|--------|
| **Desktop** | Split Screen (Lado a lado) |
| **Tablet** | Stacked (Planner em cima, Intel embaixo) |
| **Mobile** | Tabs (Alternar entre Planner / Macros) |

---

## 🧩 Componentes Necessários

### Organisms
- [ ] `MealSection` - Grupo de alimentos por refeição
- [ ] `NutritionPanel` - Painel lateral de dados
- [ ] `MacroChart` - Gráfico de donut interativo

### Molecules
- [ ] `FoodCard` - Card de item alimentar com imagem e macros
- [ ] `MicronutrientRow` - Linha de micronutriente com meta
- [ ] `GlycemicMeter` - Medidor visual de carga glicêmica

### Atoms
- [ ] `MacroDot` - Indicador visual de macro (cor + valor)
- [ ] `TagBadge` - Tags de propriedades (Vegan, Keto)

---

## 🎨 Cores Específicas (Dark Mode)

```css
--diet-bg-left: #0d1615;
--diet-bg-right: #0b1211;
--diet-card-bg: #1a2c28;
--diet-text-primary: #ffffff;
--diet-text-secondary: #9ca3af;

/* Macros */
--macro-protein: #10b981; /* Green */
--macro-carbs: #3b82f6;   /* Blue */
--macro-fat: #d946ef;     /* Purple/Pink */
```

---

## 📁 Arquivos de Referência

```
inspiration/stitch_patient_electronic_health_record/intelligence-driven_diet_builder/
├── screen.png      ← Screenshot do design
└── code.html       ← Código HTML/Tailwind completo
```

---

*— Uma, desenhando com empatia* 💝
