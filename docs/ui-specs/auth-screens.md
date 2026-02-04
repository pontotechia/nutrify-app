# 📋 UI Specification: Telas de Autenticação

> **Documento de Especificação de UI** para implementação pelo @dev (Dex)  
> **Criado por:** Uma (UX/UI Designer)  
> **Status:** ✅ Aprovado para implementação  
> **Última atualização:** 2026-01-30

---

## ⚠️ REGRA OBRIGATÓRIA PARA IMPLEMENTAÇÃO

Este documento é a **FONTE DA VERDADE** para implementação das telas de autenticação.
O desenvolvedor (@dev) **DEVE** seguir estas especificações **EXATAMENTE** como descritas.

**Referências visuais obrigatórias:**
- 📁 `inspiration/tela de login e registro/stitch_patient_electronic_health_record/login_screen_white_label/screen.png`
- 📁 `inspiration/tela de login e registro/stitch_patient_electronic_health_record/registration_screen_white_label/screen.png`

---

## 🎨 Design Tokens Específicos

```css
/* Cores */
--primary: #19e6b3;
--primary-hover: #16cc9f;
--background-light: #f6f8f7;
--background-dark: #11211d;
--border-light: #d0e7e1;
--text-primary: #0e1b18;
--text-secondary: #4e9785;

/* Tipografia */
--font-family: 'Inter', sans-serif;

/* Border Radius */
--radius-default: 0.25rem;
--radius-lg: 0.5rem;
--radius-xl: 0.75rem;
--radius-2xl: 1rem;
--radius-full: 9999px;

/* Input Height */
--input-height: 44px; /* h-11 */
--button-height: 56px; /* h-14 para botão principal register */
```

---

## 📱 Tela de Login

### Layout

| Elemento | Especificação |
|----------|---------------|
| **Container** | `max-w-[1000px]`, `rounded-xl`, `shadow-xl`, split 50/50 desktop |
| **Lado Esquerdo** | Imagem de fundo + overlay + citação + badge "Nutrify Platform" |
| **Lado Direito** | Formulário de login centralizado |
| **Mobile** | Apenas formulário, sem imagem lateral |

### Componentes do Formulário

#### Logo
```
- Container flex com gap-2
- Ícone SVG Nutrify (size-8) cor primary
- Texto "Nutrify" h2 text-2xl font-bold
```

#### Headline
```
- Título: "Bem-vindo de volta" (text-3xl font-bold)
- Subtítulo: "Acesse sua conta para gerenciar seus pacientes" (text-sm text-gray-500)
- Alinhamento: center
- Margem inferior: mb-8
```

#### Campo Email
```
- Label: "E-mail" (text-sm font-medium mb-1.5)
- Ícone: mail (Material Symbols) posição left-3
- Input:
  - height: h-11 (44px)
  - padding: pl-10 pr-4
  - border: border-[#d0e7e1]
  - border-radius: rounded-lg
  - background: bg-white
  - placeholder: "seu@email.com"
  - focus: ring-2 ring-primary/20 border-primary
```

#### Campo Senha
```
- Label: "Senha" (text-sm font-medium mb-1.5)
- Ícone: lock (Material Symbols) posição left-3
- Input: mesmas especificações do email
- placeholder: "••••••••"
```

#### Lembrar de mim / Esqueci senha
```
- Container: flex justify-between items-center
- Checkbox: size-4 rounded text-primary
- "Lembrar de mim": text-gray-600 text-sm
- "Esqueci minha senha": text-primary font-medium text-sm (link)
```

#### Botão Entrar
```
- width: w-full
- height: h-11
- background: bg-primary hover:bg-[#16cc9f]
- text: text-[#0e1b18] font-bold
- border-radius: rounded-lg
- shadow: shadow-sm shadow-primary/20
- Ícone: login (Material Symbols) após texto
```

#### Link Cadastro
```
- Texto: "Não tem uma conta?"
- Link: "Cadastre-se agora" (font-bold text-[#0e1b18] hover:underline)
- Alinhamento: center
- Margem: mt-8
```

#### Footer
```
- Texto: "Powered by Nutrify SaaS"
- Style: text-[11px] text-gray-400 uppercase tracking-widest
- Border: border-t border-gray-100
- Padding: pt-8
```

### Lado Esquerdo (Desktop Only)

```
- Imagem de fundo: cover, center
- Overlay: bg-primary/10 mix-blend-multiply
- Card de citação:
  - Background: bg-black/20 backdrop-blur-md
  - Border: border border-white/20
  - Padding: p-6
  - Border-radius: rounded-lg
  - Texto: text-lg font-medium text-white
- Badge:
  - Linha decorativa: h-1 w-8 bg-primary rounded-full
  - Texto: "NUTRIFY PLATFORM" (text-sm font-semibold uppercase tracking-wider)
```

---

## 📝 Tela de Registro

### Layout

| Elemento | Especificação |
|----------|---------------|
| **Container** | Full width, split 50/50 desktop |
| **Lado Esquerdo** | Background: `bg-primary` sólido + conteúdo marketing |
| **Lado Direito** | Formulário de registro com scroll |
| **Mobile** | Header com logo + apenas formulário |

### Lado Esquerdo (Desktop)

#### Logo
```
- Container: size-10 bg-white rounded-lg
- Ícone: SVG Nutrify em text-primary
- Nome: "Nutrify" (text-2xl font-black text-[#0e1b18])
```

#### Headline Marketing
```
- Título: "Transforme sua prática nutricional" (text-5xl font-black text-[#0e1b18])
- Subtítulo: plataforma completa... (text-lg font-medium text-[#0e1b18]/80)
```

#### Lista de Features (Checkmarks)
```
- Ícone container: size-6 rounded-full bg-white/20
- Ícone: check (Material Symbols) text-[#0e1b18]
- Texto: font-medium text-[#0e1b18]
- Features:
  1. "Planos alimentares automatizados"
  2. "Prontuário eletrônico completo"
  3. "Aplicativo exclusivo para pacientes"
```

#### Imagem Preview
```
- Container: rounded-2xl aspect-video shadow-2xl border-4 border-white/20
- Background: imagem do dashboard
```

### Lado Direito (Formulário)

#### Headline
```
- Título: "Crie sua conta" (text-3xl font-bold text-[#0e1b18])
- Subtítulo: "Comece seu teste grátis de 14 dias..." (text-base font-medium text-[#4e9785])
```

#### Campos do Formulário

Todos os campos seguem o padrão:
```
- Label: text-sm font-semibold text-[#0e1b18]
- Input container: relative
- Ícone: Material Symbols, left-4, text-[#4e9785] text-xl
- Input:
  - padding: pl-12 pr-4 py-3.5
  - height: ~56px (py-3.5)
  - background: bg-[#f6f8f7]
  - border: border-[#d0e7e1]
  - border-radius: rounded-lg
  - focus: ring-2 ring-primary/50 border-primary
  - placeholder: text-[#4e9785]/60
```

| Campo | Ícone | Placeholder |
|-------|-------|-------------|
| Nome Completo | `person` | "Ex: Dra. Ana Silva" |
| E-mail Profissional | `mail` | "seu@email.com" |
| Registro CRN | `badge` | "00000/P" |
| Senha | `lock` | "Mínimo 8 caracteres" |

#### Campo Senha (especial)
```
- Botão toggle visibility: posição right-4
- Password strength indicator:
  - 4 barras: h-1 flex-1 rounded-full
  - Ativa: bg-primary
  - Inativa: bg-[#d0e7e1]
```

#### Checkbox Termos
```
- Checkbox: w-5 h-5 rounded text-primary
- Texto: text-sm text-[#4e9785]
- Links: "Termos de Uso" e "Política de Privacidade" (text-primary font-bold hover:underline)
```

#### Botão Criar Conta
```
- width: w-full
- height: h-14 (56px)
- background: bg-primary hover:brightness-105
- text: text-[#0e1b18] font-bold text-lg
- border-radius: rounded-xl
- shadow: shadow-lg shadow-primary/20
- Ícone: arrow_forward (Material Symbols) após texto
- Efeito: active:scale-[0.98]
```

#### Link Login
```
- Texto: "Já tem uma conta?"
- Link: "Fazer login" (text-primary font-bold hover:underline)
```

#### Footer Trust Badges
```
- Título: "Confiado por nutricionistas em todo o Brasil" (text-xs uppercase tracking-widest font-bold text-[#4e9785]/70)
- Logos: grayscale opacity-50
  - "HEALTH·LAB"
  - "CLINIC+"
  - "NUTRI.CO"
```

---

## 🔧 Componentes a Criar/Atualizar

### Atoms
- [ ] `AuthInput` - Input com ícone à esquerda (Material Symbols)
- [ ] `AuthButton` - Botão primário com ícone e loading state
- [ ] `PasswordInput` - Input com toggle visibility e strength indicator
- [ ] `Checkbox` - Checkbox estilizado

### Molecules
- [ ] `AuthFormField` - Label + Input + Error message
- [ ] `FeatureItem` - Checkmark + texto

### Organisms
- [ ] `LoginForm` - Formulário completo de login
- [ ] `RegisterForm` - Formulário completo de registro
- [ ] `AuthHeroPanel` - Painel lateral com branding

### Templates
- [ ] `AuthLayout` - Layout split-screen com branding + form

---

## 📐 Responsividade

| Breakpoint | Login | Registro |
|------------|-------|----------|
| **Desktop (lg+)** | Split 50/50 | Split 50/50 |
| **Tablet (md)** | Split 50/50 | Form only |
| **Mobile (sm)** | Form only | Header + Form |

---

## ♿ Acessibilidade

- [ ] Labels associados aos inputs via `htmlFor`
- [ ] `aria-invalid` em campos com erro
- [ ] Focus visible com ring
- [ ] Contraste mínimo WCAG AA
- [ ] Keyboard navigation

---

## 📁 Arquivos de Referência

```
inspiration/
└── tela de login e registro/
    └── stitch_patient_electronic_health_record/
        ├── login_screen_white_label/
        │   ├── screen.png      ← Screenshot do design
        │   └── code.html       ← Código HTML/Tailwind
        └── registration_screen_white_label/
            ├── screen.png      ← Screenshot do design
            └── code.html       ← Código HTML/Tailwind
```

---

## ✅ Checklist de Validação

Antes de marcar como concluído, verificar:

- [ ] Layout match visual com screenshots
- [ ] Cores conferem com tokens (#19e6b3, #0e1b18, etc.)
- [ ] Tipografia Inter aplicada
- [ ] Ícones Material Symbols implementados
- [ ] Estados de hover/focus corretos
- [ ] Responsividade funcional
- [ ] Dark mode suportado (se aplicável)

---

*— Uma, desenhando com empatia* 💝
