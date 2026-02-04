# 📋 UI Specification: Minimalist Focused EHR (Prontuário)

> **Documento de Especificação de UI** para implementação pelo @dev (Dex)  
> **Criado por:** Uma (UX/UI Designer)  
> **Design System:** Modern Edge v2.0  
> **Última atualização:** 2026-01-30

---

## ⚠️ REGRA OBRIGATÓRIA PARA IMPLEMENTAÇÃO

Este documento é a **FONTE DA VERDADE** para implementação do Prontuário Eletrônico.
O desenvolvedor (@dev) **DEVE** seguir estas especificações **EXATAMENTE** como descritas.

**Referência visual obrigatória:**
- 📁 `inspiration/stitch_patient_electronic_health_record/minimalist_focused_ehr/screen.png`

---

## 🎨 Conceito: Focused Single-Column

Um design de prontuário focado em **leitura sequencial e redução de carga cognitiva**. Ao contrário de prontuários tradicionais cheios de abas horizontais, este utiliza uma navegação vertical limpa e apresenta os dados em uma "história" visual.

- **Layout:** Sidebar de Navegação Interna + Área de Conteúdo Fluida
- **Estética:** Clean White com acentos suaves
- **Foco:** Dados biométricos visualizados graficamente (não apenas tabelas)

---

## 🏗️ Estrutura do Layout

```css
.ehr-layout {
  display: flex;
  height: 100%;
  background-color: #ffffff;
}
```

### 1. Internal Sidebar (Navegação Secundária)

Diferente da sidebar principal do app, esta é específica do paciente.

```css
.patient-nav {
  width: 240px;
  background-color: #F8FAFC; /* Slate-50 */
  border-right: 1px solid #e2e8f0;
  padding: 24px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
```

**Back Link:**
- "← Back to Dashboard" (text-xs text-gray-400 mb-6 uppercase tracking-wide)

**Items de Navegação:**
- Estilo: Vertical pills
- Active: bg-green-50 text-emerald-700 font-medium
- Inactive: text-gray-600 hover:bg-gray-100
- Ícones: Material Symbols (Overview, Biometrics, Plans, History)

**Patient Widget (Bottom):**
- Card fixo no rodapé da nav
- Info: Next Appointment (Green bg light)

### 2. Main Patient Content

```css
.patient-content {
  flex: 1;
  padding: 40px 60px;
  overflow-y: auto;
  max-width: 1200px; /* Leitura confortável */
}
```

#### Header do Paciente
- **Avatar:** Grande (80x80px) circular
- **Info:**
  - Name: "Sarah Jenkins" (text-3xl font-bold)
  - Tags: "Active Client", "34 yrs", "Female", "Hypertrophy Phase" (Green text)
- **Actions:** Buttons "Message" (Ghost) e "Archive" (Ghost)

#### Seção: Biometrics & Vitals

**Cards de Métricas (Key Performance Indicators):**
- Grid de 3 colunas
- **Card Design:**
  - Bg: White border border-gray-100 rounded-xl p-6
  - Label: "Current Weight" (small gray)
  - Value: "142 lbs" (Large bold)
  - Trend: Badge pill "+1.2%" (Green/Red)

**Gráfico de Tendência (Weight Trend):**
- Container: Full width, height 300px
- Estilo: Area chart com gradiente verde suave
- Linha: Curva suave (bezier), cor Emerald #10b981
- Pontos: Hover interactive

#### Seção: Nutrition Plan Summary
- Header: "Nutrition Plan"
- Resumo visual de metas:
  - Daily Calorie Target: "2,150 / 2,400 kcal" (Progress bar verde)
  - Protein Goal: "124g / 140g" (Progress bar verde)

---

## 🧩 Componentes Necessários

### Organisms
- [ ] `PatientSidebar` - Navegação interna
- [ ] `PatientHeader` - Cabeçalho com dados demográficos
- [ ] `BiometricsGrid` - Grid de cards de vitais
- [ ] `TrendChart` - Gráfico de evolução (peso/medidas)

### Molecules
- [ ] `NavPill` - Item de menu vertical
- [ ] `VitalCard` - Card de métrica única com tendência
- [ ] `GoalBar` - Barra de progresso com labels (Target vs Actual)

---

## 🎨 Cores Específicas

```css
--ehr-nav-bg: #F8FAFC;
--ehr-content-bg: #ffffff;
--ehr-accent: #10b981; /* Emerald */
--ehr-chart-gradient-start: rgba(16, 185, 129, 0.2);
--ehr-chart-gradient-end: rgba(16, 185, 129, 0.0);
```

---

## 📁 Arquivos de Referência

```
inspiration/stitch_patient_electronic_health_record/minimalist_focused_ehr/
├── screen.png      ← Screenshot do design
└── code.html       ← Código HTML/Tailwind completo
```

---

*— Uma, desenhando com empatia* 💝
