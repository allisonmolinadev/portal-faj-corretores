# Design System — Portal FAJ Corretores

Referência rápida dos tokens e componentes do portal depois do redesign (Etapas 1–5). Vitrine viva em `#/dev/design-system` (precisa `?dev=1`).

## 1. Princípios

- **SaaS premium, moderno, arejado.** Cards brancos como "ilhas" sobre um fundo levemente colorido; sidebar flutuante preservando a identidade azul-marinho.
- **Mobile first.** No celular, tudo tem cara de app (bottom-nav em pílula flutuante).
- **Raios generosos** (28px em cards, pílula em botões/chips/selos/abas).
- **Microinterações curtas** (150–320ms) que respeitam `prefers-reduced-motion`.
- **Nenhuma cor fora dos tokens.** Tudo em `tokens.css`.

## 2. Tokens de cor

### Marca (fixa, não muda por tema)
- `--brand-dark: #040b24` — fundo da identidade (sidebar sempre; login no dark).
- `--brand-primary: #005bf2` — ações, item ativo, foco, destaques.
- `--brand-primary-2: #3380ff` — hover claro.
- `--brand-accent: #7b9dff` — acentos lavanda sutis.
- `--line-invest: #10b981`, `--line-level: #f59e0b`, `--line-realiza: #ef4444`.

### Fundo e superfícies
- `--color-bg` — fundo da página. No claro é quase branco; no dark é `#040b24`.
- `--bg-gradient` — 3 blobs radiais aplicados em `body::before` (fixed, bg-attachment fixed). Opacidade 5–8% no claro, 12–22% no dark.
- `--color-surface-1` — card base (branco puro no claro).
- `--color-surface-2` — superfície sutilmente mais escura (inputs, chips).
- `--color-surface-3` — camada mais alta (hovers em chips).
- `--surface-highlight` — gradiente linear sutil no topo do card (só visível no dark).

### Textos
- `--color-text` — texto principal.
- `--color-text-muted` — rótulos, subtítulos, metadados.
- `--color-text-subtle` — hints, placeholders, eyebrows.
- `--color-text-on-primary` — sobre `--color-primary`.

### Ações (primária)
- `--color-primary` + `--color-primary-hover` + `--color-primary-active`.
- `--color-primary-soft` — fundo sutil azul (chips/badges/variante secundária de botão).
- `--color-primary-focus` — ring do `:focus-visible` (4px).

### Feedback
- `--color-success`/`-bg`, `--color-warning`/`-bg`, `--color-danger`/`-bg`, `--color-info`/`-bg`.

### Sombras (em camadas, azuladas)
- `--shadow-sm` — detalhes finos.
- `--shadow-md` — padrão de card (duas camadas: contato + elevação).
- `--shadow-lg` — hover de card, dropdowns, sidebar flutuante.
- `--shadow-primary` — sombra azul para botão primário e chip ativo.

## 3. Tipografia

- Família: **Just Sans** (200, 300, 400, 500, 600, 700, 800). Fallback: `system-ui, -apple-system, "Segoe UI", sans-serif`.
- Escala fluida com `clamp()`: `--text-xs`, `--text-sm`, `--text-base`, `--text-md`, `--text-lg`, `--text-xl`, `--text-2xl`, `--text-3xl`, `--text-display`.
- Entrelinhas: `--leading-tight` (1.10), `--leading-snug` (1.30), `--leading-normal` (1.55).
- Tracking: `--tracking-tight` (-0.02em) em títulos grandes, `--tracking-wider` (0.14em) em eyebrows/caixa alta.
- Pesos: `--weight-regular/medium/semibold/bold/extrabold` (400–800).

### Padrão de uso
- **Página**: `.page-title` em `--text-2xl` + `--weight-extrabold` + `--tracking-tight`.
- **Card**: `.card-title` em `--text-lg` + `--weight-bold` + `--tracking-tight`.
- **Eyebrow**: 11px, `--tracking-wider`, caixa alta, `--color-text-subtle`.
- **Valor grande (uso do portal)**: `--text-3xl`, `--weight-extrabold`.

## 4. Espaçamentos, raios, tempos

- Espaçamento: escala de 4px — `--space-1` (0.25rem) até `--space-10` (4rem).
- Raios: `--radius-xs` (8), `-sm` (10), `-md` (14), `-lg` (20), `-xl` (28), `-2xl` (32), `-pill` (999), `-circle` (50%).
- Transições: `--duration-fast` (150ms), `--duration-base` (220ms), `--duration-slow` (320ms). Easings `--ease-standard` e `--ease-out`.
- Z-index: `--z-nav/topbar/dropdown/overlay/modal/toast/dev`.
- Chrome: `--topbar-height` 64px, `--bottom-nav-height` 68px, `--sidebar-width` 272px, `--sidebar-width-collapsed` 80px, `--sidebar-inset` 14px (margem flutuante).
- `--page-max` 1440px.
- Safe areas: `--safe-top/right/bottom/left`.

## 5. Temas

- Default: **claro**. Preferência manual salva em `localStorage['faj.theme']` como `light | dark | auto`.
- Script anti-flicker no `<head>` do `index.html` aplica tema antes da primeira pintura.
- `meta[name="theme-color"]` acompanha (`#fcfcfe` claro, `#040b24` dark).
- Alternância pelo seletor em **Meu perfil** ou na vitrine do design system.

## 6. Breakpoints e app shell

| Nome    | Faixa         | Layout                                                   |
|---------|---------------|----------------------------------------------------------|
| mobile  | até 767px     | topbar fixa + bottom-nav flutuante pílula                |
| tablet  | 768–1023px    | sidebar flutuante colapsada (só ícones, 80px) + topbar   |
| desktop | ≥ 1024px      | sidebar expandida 272px com rótulos + topbar com avatar  |

Classes: `.app`, `.main`, `.page`, `.page-header`, `.page-title`, `.page-sub`, `.grid-cards`.

### Sidebar flutuante
- Posição `fixed` com margem `--sidebar-inset` 14px nos 4 lados.
- Fundo `--brand-dark` sempre (preserva identidade).
- Logo branca no topo, nav scrollable, rodapé com avatar+nome+imobiliária clicável que vai pra `/perfil`.
- Item ativo: fundo rgba(255,255,255,0.08) + barra lateral azul de 3px.

### Topbar
- Blur 14px + saturate 140%.
- Mobile: logo esquerda + ações direita (sino, avatar circular).
- Desktop: avatar + nome + imobiliária em pílula clicável.

### Bottom-nav
- Mobile only. Pílula flutuante com margem lateral, blur, sombra.
- Item ativo: fundo `primary-soft`, texto/ícone `primary`.

## 7. Componentes

### Botões
- `.btn` (base pílula, 44px min-height, foco em anel azul 4px).
- `.btn-primary` — sólido azul + `--shadow-primary`.
- `.btn-secondary` — fundo `primary-soft` com texto azul.
- `.btn-ghost` — transparente, hover em `surface-2`.
- `.btn-danger` — vermelho sólido.
- Tamanhos: `.btn-sm` / `.btn-lg` / `.btn-block`.
- `.btn-icon` — circular 42px; variante `.btn-icon-soft` com fundo `surface-2`.

### Campos (`.field`)
- Label em caixa alta pequena + tracking.
- Input: `surface-2` como fundo, borda transparente, raio 14px, altura 52px.
- Foco: fundo `surface-1` + borda primária + anel 4px.
- Afixo olho da senha pra password (`togglePassword`).
- Busca: `.search-field` com ícone à esquerda que vira azul no focus.

### Cards
- `.card` — raio 28px, sombra em 2 camadas, hover eleva 2px.
- `.card-media` — card com imagem de capa e gradient escuro embaixo. Selo em pílula com blur (`.card-media-tag`), CTA em pílula semi-transparente (`.card-media-cta`).

### Selos / badges
- Caixa alta, 11px, tracking 4%. Variantes por semântica (`-primary`, `-soft`, `-success`, `-warning`, `-danger`, `-info`, `-neutral`) e por negócio (`-novo`, `-atualizado`, `-importante`, `-convite`).

### Chips (filtros)
- Pílula, altura 40px. Ativo com fundo primária + sombra primária.

### Modal
- Overlay `--color-overlay` 72%. Diálogo em card com raio 20px, foco preso, Esc fecha, backdrop-filter sutil.

### Toast
- Posicionado acima da bottom-nav no mobile, canto inferior direito no desktop. 3 variantes (success/error/info).

### Skeleton
- `linear-gradient` + animação `skeleton-wave`. Respeita `prefers-reduced-motion` (vira opacidade constante).

### Tabelas (`.data-table`)
- Desktop: cabeçalho discreto em caixa alta pequena. Linhas com hover suave.
- Mobile: tabela vira cards verticais com labels à esquerda (via `td[data-label]`).

### Uso do portal (`.uso-*`)
- `.uso-stat` — card de indicador com eyebrow pequeno + valor em `--text-3xl` + descrição.
- `.uso-stat-primary` — variante azul sólida para destaque.
- `.uso-bar` — barra horizontal com fill em primária.
- `.uso-bloco` — card de lista com cabeçalho (eyebrow + título).

### Status da obra (`.obra-status`)
Componente em `js/ui/status-obra.js` + `css/components/status-obra.css`. Fica na seção "Obra" da página do empreendimento. Só tokens do tema; acompanha claro e escuro.
- **Título** centralizado, caixa alta, bold, até 32px, `--color-text`.
- **Barra geral** (`.progress`) 24px abaixo, largura total: trilho 14px, `--radius-pill`, `--color-surface-3`; preenchimento `--color-primary`. Percentual à direita, embaixo (16px, bold). Sem valor, barra vazia e "—".
- **Andamento atual** 20px abaixo, centralizado, caixa alta: rótulo em `--color-text-muted` + situação em bold `--color-text`. Some se o empreendimento não tiver situação.
- **Boxes das etapas** (`.obra-etapa`) 48px abaixo: grade 1 / 2 / 4 colunas pela largura do bloco (container query: 560px e 1000px), gap 24px, mesma altura. Fundo `--color-surface-2`, raio `--radius-sm`, `--obra-box-shadow` (sombra só no claro) e `--obra-box-border` (borda só no escuro), padding 24px × 32px.
- **Anel** (`progressRing`): SVG 48px, traço 3px, trilho `--color-border-strong`, arco `--color-primary`, do topo no sentido horário. Com 0%, só o trilho. 40px até o texto (nome 16px bold, percentual 18px regular).
- Percentuais com `formatPercent()`: "32,08%". Valor não informado: "—", anel vazio, sem `aria-valuenow`.
- O bloco aparece em todos os empreendimentos, com ou sem dados.
- Animação: barra e anéis preenchem em 800ms quando o bloco entra na tela (IntersectionObserver, uma vez). Com `prefers-reduced-motion`, já nascem cheios.
- Acessibilidade: barra e cada anel são `role="progressbar"` com `aria-valuemin/max/now` e `aria-label` ("Avanço geral: 28,10%", "Fundação: 90,00%").
- Painel: `etapaBox(nome, valor, { animate: false })` e `progressBar(...)` dão a prévia ao lado de cada campo (`.obra-campo`).

### Páginas de autenticação
- Layout **dividido no desktop**: `.auth-form-side` (card do form) + `.auth-brand-side` (painel azul-marinho com blobs e título grande).
- No dark o painel some e o form ganha fundo de marca + blobs (visual original premium).

## 8. Ícones

- SVG inline, linha, traço **1.75px**, caixa **24×24**.
- Fonte única em `js/ui/icons.js`. Use `icon("home")`.
- Set atual (24 ícones): `home`, `boxes`, `calendar`, `bell`, `bell-plus`, `shield`, `building`, `folder`, `users`, `chart`, `user`, `search`, `check`, `close`, `eye`, `eye-off`, `arrow_back`, `menu`, `download`, `warning`, `info`, `sun`, `moon`, `logout`.

## 9. Acessibilidade

- Contraste WCAG AA em todos os pares texto/fundo nos dois temas.
- `:focus-visible` com `box-shadow: 0 0 0 4px var(--color-primary-focus)` (anel azul 4px).
- Alvos de toque ≥ 44px em `.btn`, `.btn-icon`, `.bottom-nav-item`.
- `prefers-reduced-motion: reduce` desabilita transições/animações, skeletons viram opacidade.
- `.sr-only` para conteúdo só para leitores de tela.
- `[hidden]` honrado sobre `display:flex` via regra `!important` no reset.
- Diálogos com foco preso, `role="dialog"`, `aria-modal="true"`, Esc fecha.

## 10. Como usar nas páginas

- Toda copy em `js/config/copy.js` — textos auxiliares que o PDF não cobre vão em `SISTEMA` como `[FALTA COPY: ...]`.
- Erros: use `mensagemErro(err, fallback)` — mapeia `err.code` pra copy do PDF (`ERROS.*`).
- Nunca use `innerHTML` com dado dinâmico. Use `html` tagged template de `utils/dom.js` ou `el(tag, attrs, ...children)`.
- Interaja com a store via `getState()`, `subscribe(cb)`, `setSession()`, `setTheme()`.
- Rotas em `js/router.js` (declare novas com `path`, `title`, `render`, e opcionalmente `perfis` ou `modulo`).
- Vitrine viva em `#/dev/design-system` — ao mudar tokens, abra pra conferir antes de ir pras telas.
