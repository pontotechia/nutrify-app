# 🎨 Guia de Implementação de UI - Nutrify

> **Documento obrigatório para todos os agentes de desenvolvimento**  
> **Criado por:** Uma (UX/UI Designer)  
> **Atualizado em:** 2026-01-30

---

## ⚠️ REGRA CRÍTICA

**TODO CÓDIGO DE UI DEVE SEGUIR AS ESPECIFICAÇÕES DESTE GUIA E DOS DOCUMENTOS DE UI-SPECS.**

O agente @dev (Dex) **DEVE**:
1. Consultar os arquivos em `docs/ui-specs/` **ANTES** de implementar qualquer tela
2. Usar os componentes do Design System em `src/components/`
3. Seguir os Design Tokens definidos
4. Validar visualmente contra os screenshots em `inspiration/`

---

## 📁 Estrutura de Documentação de UI

```
docs/
└── ui-specs/                    ← FONTE DA VERDADE
    ├── auth-screens.md          ← Login, Register, Forgot Password
    ├── dashboard-screens.md     ← Dashboard, Stats, Navigation
    └── [future-screens].md      ← Novas telas

inspiration/                     ← REFERÊNCIAS VISUAIS
└── [feature-name]/
    └── [design-source]/
        ├── screen.png           ← Screenshot de referência
        └── code.html            ← Código base (se disponível)
```

---

## 🎨 Design System

### Localização dos Componentes

```
src/components/
├── atoms/           ← Componentes básicos (Button, Input, etc.)
├── molecules/       ← Combinações simples (Card, NavItem, etc.)
└── organisms/       ← Seções completas (Header, Sidebar, etc.)
```

### Design Tokens

Os tokens estão definidos em:
- `src/styles/tokens.css` - Variáveis CSS globais
- `tailwind.config.js` - Configuração Tailwind (se usado)

### Cores Principais

```css
--primary: #19e6b3;          /* Verde Nutrify */
--primary-dark: #16cc9f;     /* Hover state */
--text-primary: #0e1b18;     /* Texto principal */
--text-secondary: #4e9785;   /* Texto secundário */
--background: #f6f8f7;       /* Fundo claro */
--border: #d0e7e1;           /* Bordas */
--surface: #ffffff;          /* Cards/Superfícies */
```

### Tipografia

- **Font Family:** Inter (Google Fonts)
- **Tamanhos:** Usar variáveis `--text-xs` até `--text-5xl`
- **Pesos:** 400 (normal), 500 (medium), 600 (semibold), 700 (bold), 800+ (black)

---

## 📋 Workflow de Implementação

### 1. Antes de Começar

```
✅ Verificar se existe spec em docs/ui-specs/
✅ Verificar se existe referência visual em inspiration/
✅ Verificar componentes existentes no Design System
✅ Consultar tokens de design
```

### 2. Durante a Implementação

```
✅ Usar componentes do Design System (não criar do zero)
✅ Seguir especificações de cor, tamanho, espaçamento
✅ Implementar estados (hover, focus, disabled, loading)
✅ Garantir responsividade conforme spec
```

### 3. Após a Implementação

```
✅ Comparar visualmente com screenshots de referência
✅ Testar responsividade (mobile, tablet, desktop)
✅ Verificar acessibilidade básica
✅ Atualizar checklist no doc de spec
```

---

## 🔗 Referências Rápidas

| Tela | Spec | Screenshots |
|------|------|-------------|
| Login | `docs/ui-specs/auth-screens.md` | `inspiration/tela de login e registro/.../login_screen_white_label/screen.png` |
| Registro | `docs/ui-specs/auth-screens.md` | `inspiration/tela de login e registro/.../registration_screen_white_label/screen.png` |
| Dashboard | `docs/ui-specs/dashboard-screens.md` | (a criar) |

---

## 🚫 O Que NÃO Fazer

- ❌ Criar estilos inline sem tokens
- ❌ Inventar cores não especificadas
- ❌ Ignorar screenshots de referência
- ❌ Criar componentes duplicados
- ❌ Usar placeholders em produção
- ❌ Pular validação visual

---

## ✅ O Que SEMPRE Fazer

- ✅ Consultar specs antes de codar
- ✅ Usar componentes existentes
- ✅ Seguir tokens de design
- ✅ Validar contra referências
- ✅ Documentar desvios (se necessário)
- ✅ Pedir clarificação à Uma se houver dúvida

---

## 📞 Contato

Se houver dúvidas sobre especificações de UI, ativar:

```
/ux-design-expert
```

A Uma (UX/UI Designer) irá esclarecer e atualizar documentação se necessário.

---

*— Uma, desenhando com empatia* 💝
