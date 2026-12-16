# CLAUDE.md — Portal FAJ Corretores

Regras deste projeto para sessões futuras do Claude Code. Leia antes de começar qualquer tarefa.

## 1. Fonte da verdade

- A estrutura das telas e a copy final estão no PDF **"Portal FAJ Corretores — Estrutura e copy das telas"**, extraído em `docs/_pdf_source.txt` como referência rápida.
- **Nunca invente texto visível ao usuário.** Faltou copy? Use o placeholder `[FALTA COPY: descrição]` e registre em `docs/PENDENCIAS.md`.
- Texto entre aspas no PDF é literal (mantém a regra de só a primeira letra maiúscula em títulos e botões).
- Texto entre colchetes é dado dinâmico — nunca fixar no HTML.
- O nome "Portal FAJ Corretores" nunca substitui a logo; use o arquivo oficial.
- Toda a copy fica centralizada em `js/config/copy.js`, agrupada por tela.

## 2. Stack e restrições

- HTML5 semântico, CSS3 puro (tokens, grid, flexbox, container queries), JavaScript ES2022 com ES Modules.
- **Sem frameworks, sem bibliotecas UI, sem build, sem CDN.**
- Ícones SVG inline próprios (linha, traço 1.75px, 24px) em `js/ui/icons.js`.
- SPA com roteamento por hash. Guarda de rotas por perfil e permissão em `js/router.js`.
- Live Server do VS Code é o runtime oficial de desenvolvimento (ES Modules exigem servidor).
- `innerHTML` com dado dinâmico é proibido sem passar pelo helper `html` (escape automático) em `js/utils/dom.js`.
- `localStorage` só para preferências de interface (tema, avisos dispensados, perfil do modo dev). **Nada de dado de negócio.**

## 3. Arquitetura

Tudo (projeto + documentação) vive em `portal_faj_corretores/docs/`. O servidor `node scripts/serve.mjs` sobe a partir dessa pasta.

```
portal_faj_corretores/
└── docs/                        ← RAIZ DO PROJETO
    ├── index.html
    ├── manifest.json
    ├── CLAUDE.md
    ├── README.md
    ├── BACKEND.md
    ├── DESIGN-SYSTEM.md
    ├── PENDENCIAS.md
    ├── _pdf_source.txt           (extração do PDF para consulta rápida)
    ├── Portal FAJ Corretores - Estrutura e copy das telas.pdf
    ├── fonts/                    Just Sans (.ttf)
    ├── assets/
    │   ├── brand/                logos oficiais + ícones PWA
    │   └── img/exemplo/          capas placeholder SVG
    ├── scripts/
    │   └── serve.mjs             servidor Node para desenvolvimento
    ├── css/
    │   ├── base/                 tokens, reset, fonts, typography
    │   ├── layout/               app-shell, topbar, bottom-nav, sidebar
    │   ├── components/           button, card, badge, chip, input, modal, toast, skeleton, empty-state, tabs...
    │   ├── pages/
    │   └── main.css
    └── js/
        ├── main.js
        ├── router.js
        ├── config/               navigation.js, constants.js, copy.js
        ├── state/                store.js
        ├── services/             auth, empreendimentos, materiais, comunicados, agenda, notificacoes, gestao, uso, api.js
        ├── mock/                 dados de exemplo (1 arquivo por entidade)
        ├── ui/                   componentes + icons.js
        ├── pages/                1 arquivo por tela / módulo
        └── utils/                dom.js, format.js, validate.js, device.js, ics.js
```

Regras de arquitetura:
- Páginas **só** falam com `services/`. Nunca importar de `mock/` direto.
- Cada serviço tem `USE_MOCK` em `config/constants.js`. Mock atrasa 300–700ms. JSON do mock = JSON que a API real devolverá.
- Serviços retornam Promises e lançam `{ code, message }` com códigos documentados em `docs/BACKEND.md`.
- Menu do portal e menu do painel vêm de `js/config/navigation.js` (chave, rótulo, ícone, rota, permissão). Galeria/Premiações/Eventos entram só adicionando item.

## 4. Tokens e temas

- Toda cor **só** vive em `css/base/tokens.css`. Nenhum hex solto fora dali.
- Dois temas completos (`data-theme="light|dark"` no `<html>`), tokens espelhados.
- Base: fundo escuro `#040b24`, primária `#005bf2`. Resto da paleta derivada (surface-1..3, borders, textos, estados).
- Escala tipográfica fluida com `clamp()`.
- Script inline no `<head>` aplica tema salvo antes da primeira pintura (anti-flicker).
- `meta theme-color` acompanha o tema.
- Todo par texto/fundo passa em WCAG AA.

## 5. Padrões de código

- Nomes em português para rotas, copy, config; **código em inglês** (nomes de função, variáveis, arquivos JS/CSS).
- Comentários só quando a regra de negócio não é óbvia; nada de docstring expansivo.
- Datas em pt-BR via `Intl.DateTimeFormat` e `Intl.RelativeTimeFormat` em `js/utils/format.js`.
- Data "hoje" do mock é configurável — selos de 7 dias devem aparecer nos testes.
- Nunca referenciar links do Google Drive no front. O download é sempre por id do material no endpoint do portal.

## 6. Acessibilidade (sem negociação)

- Navegação completa por teclado, foco visível na cor primária.
- `aria-current` no item ativo; `aria-live` para toasts e progresso de download.
- Diálogos com foco preso e Esc.
- `alt` em todas as imagens (do dado), `loading="lazy"`.
- `document.title` atualiza a cada rota.
- Zero erros no console.

## 7. Como validar mudanças

1. Rodar com Live Server.
2. Testar em 360px, 390px, 768px, 1280px e 1920px — nos dois temas.
3. Rodar com `?dev=1` e testar os perfis simulados.
4. Nada quebrado no console, sem CSS/JS inline não documentado, nenhuma copy inventada.

## 8. Plano de fases (ver briefing)

Trabalho em fases. Ao fim de cada fase: atualizar docs, listar o que testar, **parar** e aguardar confirmação do usuário para seguir.
