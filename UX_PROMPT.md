# Prompt for UX Design Expert

**Objective:** Create a high-fidelity visual design reference for the refactored Patient Detail Dashboard in the Nutrify web application.

**Context:**
The Patient Detail view is being refactored from a constrained, centered layout to a modern, immersive **Full-Screen Dashboard**. The new design aims to maximize screen real estate, improve workflow efficiency for nutritionists, and offer a premium, tech-forward aesthetic (Cyberpunk/Glassmorphism influences but clean enough for clinical use).

**Key Design Elements to Visualize:**

1.  **Global Layout (Full Screen):**
    *   No side margins causing wasted space. The content should breathe and fill the viewport (`w-full`, `h-screen`).
    *   **Sticky Header:** A sleek, glassmorphic header at the top containing:
        *   Patient Identity (Avatar/Initials, Name, Age, Status tag).
        *   Global Actions (Theme Toggle Dark/Light, Back to List).
        *   **Integrated Tab Navigation:** Tabs (Dados Pessoais, Anamnese, Planejamento, Cardápio) should be embedded directly within the bottom of the header or immediately below it, acting as the primary navigation anchor.

2.  **Color Palette & Theming (Dark & Light Mode):**
    *   **Dark Mode (Primary):** Deep slate/obsidian backgrounds (`#0f172a`, `#0e1c17`), Emerald/Teal accents for primary actions and stats, white text. Using subtle gradients and glassmorphism (blur effects) for cards.
    *   **Light Mode:** Clean white/gray backgrounds (`#f8fafc`), high contrast text, soft shadows for depth, preserving the Emerald accents for brand consistency.

3.  **Specific Tab Views:**

    *   **"Dados Pessoais" (Overview):**
        *   A "Hero Section" or major card displaying the patient's core info in a visually rich way (e.g., large typography for name, visual tags for objective).
        *   Interactive form fields that look more like data displays until edited (clean borders, spacious inputs).

    *   **"Anamnese" (Immersive Grid):**
        *   A 3-Column Layout to showcase the density of clinical data without scrolling forever.
        *   **Col 1:** Objective & Lifestyle (Icons, quick selects).
        *   **Col 2:** Nutrition Habits (Water intake visual, meal count).
        *   **Col 3:** Clinical History (Pathologies, Medications) - text areas that look like clinical notes.

    *   **"Planejamento" (Interactive Dashboard):**
        *   **Left Panel:** Energy Metrics (Basal Metabolic Rate card with big numbers, Activity Factor selector pills).
        *   **Right Panel:** Macro Distribution. A large customized Donut Chart (SVG style) intersected by interactive range sliders for Protein/Carbs/Fat. Real-time calculation feedback.
        *   **Visual cues:** Green for protein, Blue for carbs, Amber for fats.

    *   **"Cardápio" (Diet Builder):**
        *   App-like interface.
        *   **Sidebar:** Daily Goals summary (mini charts).
        *   **Main Area:** Meal list card stack. Each meal card is expandable, showing food items in a clean table row format.
        *   **Drawer/Sidebar:** Food Search panel that slides in from the right.

**Tone & Feel:**
*   Professional yet cutting-edge.
*   "System" feel rather than "Website" feel.
*   Reactive, fluid, and dense with useful information but not cluttered.

**Deliverables:**
*   High-fidelity mockups for both Light and Dark modes.
*   Focus on the spacing, typography hierarchy (Inter/Roboto), and the "glass" texture implementation.
