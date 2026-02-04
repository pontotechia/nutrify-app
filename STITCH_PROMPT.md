# Prompt for Stitch (v0/Bolt/etc.) - Diet Plan Editor

**Role:** Senior UX/UI Engineer.
**Task:** Create a React-based "Diet Plan Editor" screen for a Nutrition SaaS.
**Style:** Light Mode, Medical/Clean, High-Fidelity, Shadcn/UI aesthetic.

## 1. Context
We are refactoring the "Diet Plan Creation" screen. It needs to be a unified, single-screen experience that handles both the **Plan Configuration** (metadata, macros) and the **Daily Meal Planning** (adding meals/foods).

## 2. Layout Requirements
**Split Layout (Desktop):**
-   **Left Sidebar (350px - 400px, Sticky):** Contains the "Plan Settings". This is the context/rules of the plan.
-   **Main Content (Flex-1, Scrollable):** Contains the "Meal Board". This is the workspace.

## 3. Detailed Features & Fields (Must be included)

### A. Left Sidebar: "Configurações do Plano"
Wrap this in a clean card `bg-white rounded-2xl shadow-sm border border-gray-200`.

1.  **Patient & Title:**
    -   `Patient Select` (Select input): "Selecione um paciente..."
    -   `Plan Title` (Text input): "Ex: Cutting Phase 1"
    -   `Goal` (Text input): "Ex: Hypertrophy"

2.  **Duration:**
    -   Two columns side-by-side: `Start Date` and `End Date`.

3.  **Macro Targets (Critical Section):**
    -   *Visual:* Use a grid. Group by "Targets".
    -   `Total Calories` (Number input, e.g., 2000).
    -   `Protein %` (Number input, e.g., 30%).
    -   `Carbs %` (Number input, e.g., 50%).
    -   `Fat %` (Number input, e.g., 20%).
    -   *Feature:* Add a small "progress bar" or visual indicator showing if the % sum equals 100%.

4.  **Special Rules (Checkboxes/Tags):**
    -   Options: Low Carb, Vegano, Vegetariano, Sem Glúten, Sem Lactose, Cetogênica, Paleo, Jejum Intermitente.

5.  **Recommendations / Observations:**
    -   `Text Area`: "Observações Gerais" or "Recomendações Extras". A place for the nutritionist to write general notes about hydration, supplements, etc.

6.  **Actions:**
    -   Primary Button: "Salvar Configurações" (Save Settings).

### B. Main Content: "Cardápio do Dia" (Meal Board)
This section should only be active/visible (or highlighted) after the settings are saved.

1.  **Header:**
    -   Title: "Cardápio do Dia"
    -   *Macro Summary:* A horizontal bar or set of cards showing **Target vs. Actual** calories/macros based on the meals added below.

2.  **Add Action:**
    -   Large, prominent button: "Nova Refeição" (New Meal).

3.  **Meal List (The Core Interface):**
    -   Render a list of **Meal Cards**.
    -   **Meal Card Design:**
        -   **Header:** Meal Name (e.g., "Café da Manhã") + Time (e.g., "08:00").
        -   **Meal Stats:** Show the total Kcal, Protein, Carbs, Fat for *this specific meal* in the header (right side).
        -   **Visuals:** Use icons for times (Sunrise for morning, Sun for lunch, Moon for dinner).
        -   **Action:** "Trash" icon to delete the meal.

    -   **Food Table (Inside Meal Card):**
        -   Headers: Alimento, Qtd (g/ml), Kcal.
        -   Rows: Display added foods.
        -   **Interactivity:**
            -   "Remove" button (trash icon) on hover of a row.
            -   "Edit Quantity" (optional, double click).
        -   **Footer Action:** "Adicionar Alimento" (Add Food) button at the bottom of the card list.

## 4. Technical Constraints (React/Tailwind)
-   Use `lucide-react` for icons.
-   Use `grid` and `flex` for layouts.
-   Use `react-hook-form` props structure (e.g., `{...register('field_name')}`).
-   **Color Palette:**
    -   Primary: Emerald (`emerald-500`, `emerald-600`).
    -   Background: `gray-50`.
    -   Card Background: `white`.
    -   Text: `gray-900` (headings), `gray-500` (labels).

## 5. Mock Data
Please generate the code with some **dummy data** populated (e.g., one "Breakfast" meal with "Oats" and "Eggs") so the design can be fully visualized immediately.
