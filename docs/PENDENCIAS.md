# Pendências — Portal FAJ Corretores

Lista viva. Atualizar ao final de cada fase.

## 1. Copy faltante

Itens marcados no código como `[FALTA COPY: ...]`. Propostas iniciais aplicadas — pendentes de validação pela equipe de produto.

- [x] **Seletor de tema em "Meu perfil"** — "Aparência" + "Claro / Escuro / Automático" (`PERFIL.tema`). *(Fase 6)*
- [x] **Confirmação de "Marcar todas como lidas"** — toast "Tudo marcado como lido." (`NOTIFICACOES.marcarTodasConfirmacao`). *(Fase 4)*
- [x] **Confirmação de "Sair"** — diálogo "Sair do portal? / Você vai precisar entrar de novo para continuar." (`PERFIL.sairConfirm`). *(Fase 6)*
- [x] **Mensagem "As senhas não conferem."** centralizada em `CRIAR_SENHA.senhasNaoConferem`. *(Fase 3)*
- [x] **Rótulos do modo offline** — banner superior "Você está sem conexão. Algumas ações podem não funcionar." (`ERROS.bannerOffline`), separado de `ERROS.semInternet` (usado inline em falhas). *(Fase 9)*
- [x] **Eyebrows do Bento Grid no Início** — "Destaque" / "Comunicado" / "Próximo na agenda" em `INICIO.bento` (CSS aplica caixa alta). *(Redesign)*

### 1.1 Textos auxiliares de interface (`js/config/copy.js → SISTEMA`)

Rótulos operacionais e falhas técnicas que **não estão no PDF** mas o portal precisa exibir. Propostas iniciais aplicadas no namespace `SISTEMA` — pendentes de revisão pela equipe de produto.

- [x] `carregando` → "Carregando..."
- [x] `naoFoiPossivelCarregar` → "Não foi possível carregar. Tente de novo em alguns instantes."
- [x] `naoFoiPossivelSalvar`, `naoFoiPossivelPublicar`, `naoFoiPossivelDesativar`, `naoFoiPossivelAtualizar` → "Não foi possível {ação}. Tente de novo."
- [x] `naoFoiPossivelAbrirDetalhe` → "Não foi possível abrir este item. Tente de novo."
- [x] `naoFoiPossivelGerarIcs` → "Não foi possível criar o arquivo de calendário. Tente de novo."
- [x] `campoObrigatorio` → "Este campo é obrigatório."
- [ ] `PRODUTOS.filtroCidade` → chip "Todas as cidades" e rótulo "[Cidade] - [UF]" (filtro por cidade em Produtos, pedido em 18/12/2026; fora do PDF).
- [ ] `PRODUTOS.filtroTipo` → "Todos os tipos", "Casas", "Apartamento", "Loteamento", "Studios", "Salas comerciais" (pedido em 18/12/2026; fora do PDF). Confirmar singular/plural: "Apartamento" e "Loteamento" vieram no singular.
- [ ] `PRODUTOS.filtroSemResultado` → "Nenhum empreendimento com esses filtros." (combinação de filtros sem resultado; fora do PDF).
- [x] **Correções do Marketing (18/12/2026):** Treviso em Bady Bassitt; Vernazza em Catanduva (bairros de exemplo removidos); Cremona, Marsala, Carrara e Padova passaram para FAJ Realiza.
- [ ] **Filtro de linha sempre visível** (pedido em 18/12/2026): as 3 linhas aparecem para todo usuário, mesmo de imobiliária com uma linha só. Isso contraria a regra do PDF ("com 1 linha só, filtros somem"). Atualizar o PDF.
- [ ] **FAJ Level:** a linha voltou aos cadastros, mas nenhum empreendimento está nela ainda. Informar quais são.
- [ ] **Tipo de produto faltando** em 13 empreendimentos (só Nápoles, Pádua, Bari, Mazocato, Morada do Sol, SoHo Smart e Vilaparecis têm). Sem tipo, o empreendimento só aparece em "Todos os tipos". Vilaparecis ficou como loteamento pelo próprio nome.
- [ ] `percentualInvalido` → "Use um número de 0 a 100, com até duas casas decimais." (painel, campos do status da obra).
- [x] `cancelar` / `editar` / `desativar` / `ativar` / `reativar` → rótulo direto.
- [x] `selecioneOpcao` → "Selecione uma opção".
- [x] `nenhumItem` → "Nada por aqui ainda."
- [x] `voltarPara(destino)` → `Voltar para ${destino}`.
- [x] `acoes` / `statusAtivo` / `statusInativo` / `statusDesativado` → "Ações" / "Ativo" / "Inativo" / "Desativado".
- [x] `mensagemErro(err)` converte `code` dos serviços em copy do PDF; fallback cai em texto `SISTEMA.*` (já implementado).

## 2. Ativos faltantes

- [ ] **Ícone da FAJ Empreendimentos em alta resolução (SVG de preferência)** — para favicon e ícones PWA (192, 512, maskable). Hoje usaremos recorte das logos PNG existentes como provisório.
- [ ] **Logos das três linhas** (FAJ Invest, FAJ Level, FAJ Realiza) — para selos nos cards e filtros, se o design pedir. Hoje usamos chip de texto com cor por linha.
- [ ] **Manual de marca da FAJ** (cores secundárias, tipografia complementar, voz) — para alinhar tokens e tom.
- [ ] **Fotos de obra reais dos empreendimentos** — capas reais já aplicadas (18/12/2026); fotos de obra ainda são exemplo.

## 3. Decisões do produto a confirmar

- [ ] **Contato da equipe comercial em "Meu perfil"** — nome do gestor, WhatsApp, e-mail (citado no PDF como pendência).
- [ ] **Jurídico** — aviso de privacidade e termos de uso são rascunhos no PDF, precisam de validação.
- [ ] **Backend** — endpoint e stream de download, integração com Drive, login, permissões reais, notificações, e-mails.
- [ ] **Confirmar `.ics` no cliente** — o PDF deixa como "se o desenvolvimento permitir". Nossa decisão: **vamos fazer no navegador** (sem backend). Precisa de validação pela equipe.
- [ ] **Tablet (768–1023px)** — proposta: sidebar colapsada (ícones) à esquerda; sem bottom-nav. Precisa de alinhamento com designer.
- [ ] Confirmar com o comercial quais imobiliárias recebem acesso a cada novo empreendimento.
- [ ] Confirmar o tipo de produto do Residencial Morada do Sol.
- [ ] Enviar materiais e dados completos dos 6 novos empreendimentos (capas já aplicadas).
- [ ] **Capas a conferir** — Mazocato: a imagem "Angulo 2 - Humanizado" está na pasta do Mazocato, mas o "Angulo 1" aparece também na pasta da Morada do Sol. Bari: a pasta de panfleto tem renders internos com nome "FAJ_Padova_...".
- [ ] **Books e 3D reais** — na prévia, book e 3D mostram os nomes reais dos arquivos do servidor (download simulado). Regra do Marketing: usar sempre o PDF mais leve. Confirmar a versão oficial do book de Vernazza (v1 ou v1.1), Treviso (v2.0 compactado ou 2026 v1), Cremona e Marsala. Sem book: Padova, Piavon e SoHo Smart (só ficha técnica prévia). Mapa completo fora do repositório: `01 - SISTEMAS/Mapa de materiais - Portal FAJ Corretores.csv`.
- [ ] **Texto "Sobre" dos empreendimentos** — 19 empreendimentos estão com lorem ipsum provisório (`SOBRE_PROVISORIO` em `js/mock/empreendimentos.js`). Só o SoHo Smart tem texto do Marketing. Enviar a descrição de cada um.
- [ ] **Status da obra** — novo card com 4 etapas (Infraestrutura, Fundação, Estrutura, Acabamento) e avanço geral, pedido em 18/12/2026; ainda não está no PDF. Atualizar o PDF.
  - Título: o pedido trazia "Status da Obra"; aplicado "Status da obra" pela regra de só a primeira letra maiúscula. Confirmar.
  - Novo visual (18/12/2026): barra geral + "Andamento atual" + boxes com círculo. Textos fora do PDF: "Andamento atual:", a situação "Em obras" (nova situação `em_obras`, sem selo nos cards) e o rótulo "Situação" no painel.
  - Raio dos boxes: o pedido falava em cerca de 16px; não há token de 16px, usado `--radius-sm` (14px).
  - Bloco em todos os empreendimentos (pedido em 18/12/2026), inclusive lançamento e pré-lançamento. Sem dado, mostra "—". Confirmar se precisa de um texto de estado vazio.
  - O PDF não prevê estado vazio para a obra. Hoje, sem dados (ou em lançamento/pré-lançamento), o card simplesmente não aparece.
  - O campo "Etapa atual da obra" (texto livre) saiu dos dados, do painel e dos cards. Atualizar o PDF (seções Obra e Painel → Empreendimentos).
  - Nenhum empreendimento real tem dados de obra. Teste visual: "Empreendimento de teste (modo dev)", só com `?dev=1`.
- [ ] **Onde exibir tipo e unidades** — os campos `tipo` e `unidades` já estão nos dados, mas o PDF não prevê onde aparecem.
- [ ] **Comunicado de exemplo `com-05`** fala de peças novas do Residencial Nápoles, que agora não tem materiais. Revisar ou remover.
- [ ] **Categorias de materiais criadas pelo painel** — o PDF cita as 5 iniciais e menciona que o painel pode criar outras; precisamos de regra de nomes/unicidade/slug.

## 4. Melhorias futuras

- [ ] **Service Worker e offline real** — intencionalmente fora da v1 para evitar problemas de cache durante o desenvolvimento.
- [ ] **Push notifications** — opcional, depende do backend.
- [ ] **Módulos v2** — Galeria, Premiações, Eventos. Menus e permissões já aceitam, sem refactor.
- [ ] **Testes automatizados** — nenhum plano na v1. Validação é manual.
- [ ] **i18n** — toda copy centralizada em `js/config/copy.js` facilita tradução futura.

## 5. Débitos técnicos conhecidos

- [ ] Arquivo auxiliar `docs/_pdf_source.txt` (extração da copy do PDF) pode ser removido ao final da Fase 10.
- [ ] **Ícone PWA provisório** (`assets/brand/icon.svg`) é um monograma simples. Trocar por SVG oficial em alta resolução quando disponível.
- [ ] **Converter Just Sans para .woff2** para reduzir peso (ver decisão 2 do briefing — aceita ficar com .ttf na v1).

## 6. Estado atual (Fase 10 concluída — frontend v1 finalizado)

Todas as 10 fases + redesign foram concluídas. Frontend pronto pra ser ligado ao backend.

**Fase 1 — Fundação**
Tokens, dois temas completos, componentes base, app shell responsivo, roteador com guardas, store observável, modo dev com painel flutuante.

**Fase 2 — Mocks e serviços**
14 entidades em `mock/*`. Serviços de leitura/escrita com regras de visibilidade centralizadas em `services/_scope.js`. Simulação de download com Blob real.

**Fase 3 — Autenticação**
Login, Redefinir senha, Criar nova senha. Layout de auth dividido no desktop. `auth.js` com 6 credenciais mock. Sessão em sessionStorage.

**Fase 4 — Início + Notificações**
4 blocos no Início com skeleton loading. Notificações em tela cheia (mobile) ou dropdown (desktop). 8 modelos cobertos.

**Fase 5 — Produtos + Página do empreendimento**
Lista com busca em tempo real, filtros de linha (somem com 1 linha), card com selo "Atualizado". Página do empreendimento com hero, âncoras sticky, Sobre/Obra/Materiais, download real por Blob.

**Fase 6 — Comunicados + Agenda + Meu perfil**
Comunicados com filtros + "Só não lidos", críticos com "Li e entendi". Agenda com lista agrupada + calendário mensal desktop + `.ics` no cliente. Meu perfil com seletor de tema e logout.

**Fase 7 — Painel de gestão**
7 módulos CRUD: Empreendimentos, Materiais (com campo condicional "Mês de referência"), Comunicados, Agenda (validação de treinamento), Imobiliárias e corretores (2 abas), Equipe e permissões (matriz módulo × permissão). Confirmação acessível com foco preso para desativações.

**Fase 8 — Uso do portal**
Indicadores grandes (um card primário destacado), gráficos de barra CSS puros, 6 blocos em grid 2 col. Filtros por período/imobiliária/linha/empreendimento.

**Fase 9 — Avisos globais e PWA**
Aviso "Adicionar à tela inicial" (só mobile não-standalone não-dispensado), aviso de privacidade no primeiro acesso, banner offline em pílula flutuante, 404 refinado, interceptador de `SESSAO_EXPIRADA` que faz logout e redireciona. `manifest.json` pronto.

**Fase 10 — Revisão final**
Copy conferida contra o PDF (nenhuma divergência). `BACKEND.md` finalizado com checklist de integração por tela e exemplos JSON de request/response. `DESIGN-SYSTEM.md` atualizado com os tokens do redesign.

**Redesign visual aplicado**
Linguagem de SaaS premium: sidebar flutuante, topbar com blur + avatar+nome, bottom-nav em pílula flutuante, cards com raio 28px e sombras azuladas em camadas, botões pílula, login dividido no desktop. Vitrine viva em `#/dev/design-system`.

## 7. Próximos passos (versão com backend)

1. Time de backend implementa os endpoints descritos em `BACKEND.md` seções 3 e 10.
2. Integração com Google Drive conforme seção 6 (conta de serviço + endpoint de stream).
3. Em `js/config/constants.js`, trocar `USE_MOCK = false` e ajustar `API_BASE`.
4. Validar o checklist de integração por tela.
5. Resolver pendências de produto (seção 3 deste documento) antes do go-live.
6. Opcional pós-v1: service worker, push notifications, módulos Galeria/Premiações/Eventos.

## 7. Estrutura do projeto (reorganizada)

Todo o código e documentação vivem em `portal_faj_corretores/docs/`. A pasta `portal_faj_corretores/` só contém `docs/`. Veja CLAUDE.md para a árvore completa.
