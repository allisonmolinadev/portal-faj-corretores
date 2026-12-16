# Portal FAJ Corretores — Frontend

Portal da FAJ Empreendimentos para corretores e imobiliárias parceiras acessarem materiais de venda, comunicados e agenda. Esta versão é **somente frontend**, com dados de exemplo. Backend (login, permissões, notificações e downloads reais) entra depois.

## Como rodar

Todo o projeto (código + documentação) vive em `portal_faj_corretores/docs/`. Rode o servidor a partir dessa pasta:

```bash
cd portal_faj_corretores/docs
node scripts/serve.mjs 5500
# abre http://127.0.0.1:5500/
```

Alternativa: VS Code com a extensão **Live Server** apontando pra `portal_faj_corretores/docs/`.

> ES Modules exigem servidor local. Abrir `index.html` direto no navegador (`file://`) **não funciona**.

### Modo dev

Adicione `?dev=1` à URL para habilitar o seletor flutuante de perfis e estados (perfis-base, listas vazias, erros, offline, sessão expirada, primeiro acesso). O seletor some sem o parâmetro.

Perfis simulados:
- Corretor de imobiliária com 1 linha
- Corretor com 3 linhas
- Login de imobiliária
- Administrador geral
- Gestor comercial
- Marketing

## Estrutura

Ver `CLAUDE.md` para a árvore completa e as regras de arquitetura.

```
docs/
├── index.html, manifest.json, CLAUDE.md, README.md
├── BACKEND.md, DESIGN-SYSTEM.md, PENDENCIAS.md
├── _pdf_source.txt           (extração do PDF para consulta)
├── fonts/                     Just Sans
├── assets/brand/              logos e ícones PWA
├── scripts/serve.mjs          servidor de desenvolvimento
├── css/                       tokens, layout, componentes, páginas
└── js/                        roteador, config, serviços, mocks, páginas, utils
```

## Decisões de design

### Logo

Três arquivos oficiais estão em `assets/brand/`:

| Arquivo                                     | Uso principal                                                   |
|---------------------------------------------|-----------------------------------------------------------------|
| `Logo Portal FAJ Corretores Branco.png`     | Topbar e sidebar no **tema escuro** (fundo `#040b24`)           |
| `Logo Portal FAJ Corretores azul.png`       | Topbar no **tema claro** (fundo off-white)                      |
| `Logo Portal FAJ Corretores preto.png`      | Impressões e contextos de alto contraste; favicon fallback      |

A troca é automática no topo da aplicação conforme `data-theme`. Os arquivos originais não são renomeados nem removidos; `assets/brand/` é cópia.

### Cores

- `#040b24` — fundo identidade (base do tema escuro, sidebar no tema claro).
- `#005bf2` — primária (ações, item ativo, foco, hover).
- Paleta completa derivada em `css/base/tokens.css`.

### Fonte

**Just Sans** nos pesos Light (300), Regular (400), Medium (500), SemiBold (600), Bold (700), ExtraBold (800). ExtraLight (200) e condensados ficam disponíveis mas não são usados por padrão. Fallback: `system-ui, -apple-system, "Segoe UI", sans-serif`.

### Temas

Dois temas (`light`, `dark`) controlados por `data-theme` no `<html>`. **Padrão: tema claro** (fundo off-white, sidebar permanece azul-marinho para preservar identidade). Preferência manual salva em `localStorage` sob a chave `faj.theme` com valores `light | dark | auto`.

### PWA leve

Portal é site responsivo com "cara de app" no celular (viewport-fit=cover, safe areas, bottom-nav fixa, aviso de "adicionar à tela inicial"). Tem `manifest.json` e meta tags de iOS, mas **sem service worker nesta versão** (evita problemas de cache em desenvolvimento). Ver `docs/PENDENCIAS.md`.

## Documentação

- `CLAUDE.md` — regras e convenções do projeto.
- `BACKEND.md` — contrato que o backend deve implementar.
- `DESIGN-SYSTEM.md` — tokens, componentes e uso.
- `PENDENCIAS.md` — textos faltantes, ativos faltantes, melhorias futuras.
