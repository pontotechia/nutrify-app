# Prompt for Stitch: Patient Dashboard Full-Screen Refactor

## Context & Objective
We are refactoring the main Patient Detail View of the "Nutrify" application.
Currently, the interface is "boxed" in a small centered container, which wastes screen space and looks dated.
We want to transition to a **Full-Screen Immersive Dashboard** that utilizes the entire available width and height, providing a professional "command center" feel for the Nutritionist.

We also need to introduce a proper **Light/Dark Mode** toggle, ensuring the interface looks stunning in both modes.

## Visual Specifications

### 1. Layout Structure (Full Screen)
- **Sidebar (Existing):** Keep the left vertical navigation sidebar (Emerald Green/Dark) exactly as is. It acts as the global app navigation.
- **Main Content Area:** 
  - Must occupy 100% of the remaining width and 100% height.
  - **NO** floating centered boxes with huge margins.
  - **NO** "constrained container" feel.
  - The content should flow naturally to fill the screen.

### 2. Theming (Light & Dark)
- **Global Toggle:** A dedicated Switch/Toggle (Sun/Moon icon) in the top-right header area.
- **Light Mode (Clinical & Clean):**
  - Background: Soft Gray (`#F8FAFC` / `bg-slate-50`).
  - Cards: Pure White (`#FFFFFF`) with subtle borders (`border-gray-200`) and minimal shadow.
  - Text: Dark Slate (`#1E293B`) for readability.
  - Accents: Emerald Green (`#10B981`) for primary actions.
- **Dark Mode (Premium & Modern):**
  - Background: Deep Jungle/Slate (`#0F172A` or `#0e1c17`).
  - Cards: Semi-transparent Glassmorphic (`bg-white/5` or `bg-slate-800/50`) with backdrop blur.
  - Text: White/Light Gray.
  - Accents: Neon Emerald for highlights.
- **Note:** The Main Sidebar (Navigation) stays consistently Dark/Emerald across both themes to anchor the brand identity.

### 3. Header & Tab Navigation
- **Header:**
  - Patient Name (Large, bold) & Email/Status (Subtext) on the top left.
  - "Back to List" button.
  - Theme Toggle on the top right.
- **Tabs (The Core Navigation):**
  - Integrate the tabs directly into the header or immediately below it, spanning the full width.
  - Tabs: **Dados Pessoais**, **Anamnese** (History), **Planejamento** (Planning), **Cardápio** (Diet).
  - The active tab should have a clear indicator (underline or pill shape).

### 4. Content Area (Adopts functionality)
- The content inside the tabs must adapt to the new full width.
- **Anamnesis:** Forms should use a multi-column grid (2 or 3 columns) now that there is space.
- **Diet/Planning:** Tables and Charts should expand to fill the width, offering better readability.

## Desired Output (HTML/High-Fidelity)
Generate a high-fidelity HTML/Tailwind mockup showing:
1.  **The Header:** Full width, showcasing the Patient Info + Tabs + Theme Toggle.
2.  **The Content:** A sample view of the "Dados Pessoais" (Personal Data) tab in this new Full-Width layout.
    - Show how the info cards (Height, Weight, Age) look when spread out horizontally rather than stacked in a narrow column.
3.  **Style:**
    - Use Inter font.
    - Use Tailwind classes.
    - Show the **Light Mode** version as primary, but with class structure ready for Dark mode.

**Key constraint:** Do NOT change the logical flow (Tabs -> Content). Just free the UI from its box.
