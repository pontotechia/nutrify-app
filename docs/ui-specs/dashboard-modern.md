# 📋 UI Specification: Modern Edge Dashboard

> **Documento de Especificação de UI** para implementação pelo @dev (Dex)  
> **Criado por:** Uma (UX/UI Designer)  
> **Design System:** Modern Edge v2.0  
> **Última atualização:** 2026-01-30

---

## ⚠️ REGRA OBRIGATÓRIA PARA IMPLEMENTAÇÃO

Este documento é a **FONTE DA VERDADE** para implementação do Dashboard.
O desenvolvedor (@dev) **DEVE** seguir estas especificações **EXATAMENTE** como descritas.

**Referência visual obrigatória:**
- 📁 `inspiration/stitch_patient_electronic_health_record/modern_edge_dashboard/screen.png`

---

## 🎨 Conceito: Modern Edge Dashboard

Um painel de controle focado em **eficiência e clareza de dados**.
- **Layout:** Sidebar Dark + Conteúdo Off-White (#F0F2F5)
- **Header:** Sticky com efeito glassmorphic
- **Cards:** Clean white com sombras suaves e micro-interações
- **Acentos:** Emerald Green para ações primárias e tendências positivas

---

## 🏗️ Estrutura do Layout

```css
.dashboard-layout {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background-color: #F0F2F5; /* var(--content-bg) */
}
```

### 1. Sidebar (Dark)

```css
.sidebar {
  width: 288px; /* w-72 */
  height: 100%;
  background-color: #171717; /* var(--sidebar-bg) */
  color: #ffffff;
  display: flex;
  flex-direction: column;
  padding: 32px 24px;
  box-shadow: 4px 0 24px rgba(0,0,0,0.1);
  z-index: 20;
}
```

#### Elementos da Sidebar:

**Brand:**
- Icon: Eco symbol em box gradient (#19e6b3 to #14b8a6)
- Title: "Nutrify" (bold text-lg)
- Subtitle: "Modern Edge" (text-xs text-gray-400)

**Navigation:**
- Container: flex-col gap-2 mt-10
- Active Item:
  - bg: rgba(25, 230, 179, 0.1)
  - text: #19e6b3
  - icon: filled variant
- Inactive Item:
  - text: #9ca3af
  - hover: bg-white/5 text-white
  - icon: outlined variant

**Profile (Footer):**
- Container: bg-white/5 backdrop-blur border border-white/5 rounded-xl p-3
- Avatar: 40x40px rounded-full
- Info: Name (font-medium), Plan (text-xs text-gray-400)
- Logout: IconButton hover:bg-white/10

### 2. Header (Glassmorphic)

```css
.header {
  height: 80px;
  width: 100%;
  position: sticky;
  top: 0;
  z-index: 40;
  background: rgba(240, 242, 245, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(229, 231, 235, 0.5);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 40px;
}
```

#### Elementos do Header:

**Page Title:**
- H1: "Overview" (text-2xl font-bold tracking-tight text-gray-900)
- Subtitle: "Welcome back, Sarah" (text-sm font-medium text-gray-500)

**Actions:**
- Search Bar:
  - hidden md:flex
  - bg-white shadow-sm ring-1 ring-gray-900/5
  - rounded-lg h-12 w-96
  - icon: search (text-gray-400)
- Notifications:
  - Circle button bg-white shadow-sm
  - Badge: red dot absolute top-right
- Date Display:
  - Icon: calendar_today (primary)
  - Text: "Oct 24, 2023" (font-medium)

### 3. Main Content Area

```css
.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 40px;
  padding-bottom: 96px; /* espaço para FAB */
}
```

---

## 📊 Cards & Widgets

### Stats Cards (Métricas)

```css
.stat-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 8px 30px rgba(0,0,0,0.04);
  position: relative;
  overflow: hidden;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-4px);
}
```

**Conteúdo do Card:**
- Header:
  - Icon Container: size-10 rounded-full (bg-blue-50 text-blue-600)
  - Trend Badge: Pill shape bg-primary/10 text-emerald-700 font-bold (+12%)
- Body:
  - Label: "Active Clients" (text-sm text-gray-500)
  - Value: "42" (text-3xl font-bold text-gray-900)
- Decoration:
  - Gradient Blob: absolute bottom-right, blur-2xl, opacity-20

### Today's Agenda List

```css
.agenda-card {
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 2px 15px rgba(0,0,0,0.04);
  overflow: hidden;
}

.agenda-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid #f3f4f6;
  transition: background 0.2s;
}

.agenda-item:hover {
  background: rgba(249, 250, 251, 0.5);
}
```

**Item Row:**
- Avatar: size-14 rounded-full ring-2 ring-white shadow-md
- Info:
  - Name (font-bold text-gray-900)
  - Time + Type ("09:00 AM - Initial Consult")
- Status Badge:
  - Confirmed: Green
  - Virtual: Blue
  - Pending: Amber

### Recent Activity Feed

```css
.activity-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 20px;
  height: 100%;
}

.timeline {
  border-left: 2px solid #f3f4f6;
  padding-left: 16px;
  margin-left: 8px;
}

.timeline-item {
  position: relative;
  margin-bottom: 32px;
}

.timeline-dot {
  position: absolute;
  left: -21px;
  top: 4px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--color-primary);
  ring: 4px solid white;
}
```

---

## 🟢 Floating Action Button (FAB)

```css
.fab {
  position: fixed;
  bottom: 32px;
  right: 32px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background-color: #19e6b3; /* primary */
  color: #000000;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 25px rgba(25, 230, 179, 0.4);
  z-index: 50;
  transition: transform 0.2s, box-shadow 0.2s;
}

.fab:hover {
  transform: scale(1.1) rotate(90deg);
  box-shadow: 0 15px 35px rgba(25, 230, 179, 0.6);
}
```

---

## 📱 Responsividade

| Breakpoint | Sidebar | Header | Grid |
|------------|---------|--------|------|
| **Desktop** | Visible (288px) | Full Search | 3 Cols |
| **Tablet** | Collapsed (Icons) | Icon Search | 2 Cols |
| **Mobile** | Hidden (Hamburger) | Minimal | 1 Col |

---

## 🧩 Componentes Necessários

### Organisms
- [ ] `DashboardSidebar` - Navegação principal
- [ ] `DashboardHeader` - Título e busca
- [ ] `StatsGrid` - Grid de cards de métricas
- [ ] `AgendaList` - Lista de compromissos
- [ ] `ActivityFeed` - Timeline de atividades

### Molecules
- [ ] `StatCard` - Card individual de métricas
- [ ] `AgendaItem` - Linha da agenda
- [ ] `ActivityItem` - Item da timeline
- [ ] `UserSnippet` - Perfil resumido na sidebar

### Atoms
- [ ] `FabButton` - Botão flutuante
- [ ] `StatusBadge` - Pills coloridos (Confirmed, Virtual)
- [ ] `TrendIndicator` - +12% / -2%

---

## 📁 Arquivos de Referência

```
inspiration/stitch_patient_electronic_health_record/modern_edge_dashboard/
├── screen.png      ← Screenshot do design
└── code.html       ← Código HTML/Tailwind completo
```
