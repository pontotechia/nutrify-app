# Prompt Stitch: Interface de Prescrição de Dieta (Diet Builder)

## Contexto & Estilo
Crie uma interface rica, moderna e profissional para a Nutrify.
Design System:
- **Estilo:** Glassmorphism sutil, Clean, "Apple-like".
- **Cores:** Primary (Emerald/Green), Background (Slate-50/Slate-900 para Dark Mode).
- **Tipografia:** Inter/Sans-serif moderna.
- **Bordas:** Rounded-xl ou 2xl.

## Estrutura do Layout (Grid Principal)

### 1. Sidebar Esquerda (Resumo & Metas) - Coluna Fixa (W-80)
- **Card de Metas:**
  - Título: "Metas Diárias" (baseado na Story 4.0).
  - **Calorias (VET):** Gráfico circular ou barra grossa. Ex: "1500 / 2000 kcal".
  - **Macros:** 3 Barras de progresso empilhadas (Proteína, Carbo, Gordura).
    - Ex: "Proteína: 120g / 150g (80%)" - Barra Verde.
    - Ex: "Carbo: 100g / 200g (50%)" - Barra Azul.
    - Ex: "Gordura: 40g / 60g (66%)" - Barra Laranja.
  - Feedback visual: Cor muda se ultrapassar a meta (+10% tolerancia).

### 2. Área Central (Gestor de Refeições) - Flex-1
- **Header da Área:**
  - Título: "Cardápio do Dia".
  - Botão de Ação: "+ Nova Refeição".
- **Lista de Refeições (Meal Cards):**
  - Container estilo "Card" com sombra suave.
  - **Header da Refeição:**
    - Esquerda: Nome (ex: "Café da Manhã") e Horário (ex: "07:30").
    - Direita: Total de Kcal/Macros daquela refeição ("450 kcal | P: 20g C: 40g G: 10g").
    - Botões de ação iconográficos: Editar Nome, Excluir Refeição.
  - **Corpo da Refeição (Lista de Alimentos):**
    - Tabela ou Lista limpa.
    - Colunas: Nome do Alimento, Quantidade (Input editável), Medida (ex: "1 colher"), Kcal.
    - Ação em cada linha: Remover (X).
  - **Footer da Refeição:**
    - Botão largo (Full width ghost button): "+ Adicionar Alimento".

### 3. Drawer/Modal Lateral (Busca de Alimentos) - Slide-over
- Ao clicar em "+ Adicionar Alimento".
- Campo de Busca com ícone de Lupa (Auto-focus).
- Lista de Resultados com scroll.
  - Item: Nome, Categoria, Kcal/100g.
  - Ação: Botão "+" ou clique para selecionar.

## Interações Desejadas (Descrever visualmente)
- Inputs de quantidade devem parecer texto simples até passar o mouse (hover state), aí mostram borda de input.
- Botão de "Salvar Cardápio" flutuante ou fixo no topo direito.

---

## Instrução Técnica (HTML/Tailwind)
Gere o código HTML + TailwindCSS para esta view.
- Use `grid` e `flex` para layout.
- Use classes como `bg-white dark:bg-slate-800`, `text-slate-900 dark:text-gray-100`.
- Use ícones Lucide (placeholder `<i data-lucide="..."></i>`).
- Simule dados populados (Mocks) para podermos visualizar o design final.
