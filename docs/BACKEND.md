# Integração Backend — Portal FAJ Corretores

Documento para que o time de backend consiga integrar o portal sem precisar perguntar nada. Cada seção é atualizada conforme o frontend avança. **Status atual: Fase 2 concluída** (todos os mocks e serviços de leitura/escrita prontos).

---

## 1. Visão geral

### 1.1 Como trocar mock por API

- Flag global: `USE_MOCK` em `js/config/constants.js`.
- Com `USE_MOCK = true`: serviços retornam dados de `js/mock/*` com atraso simulado (300–700ms).
- Com `USE_MOCK = false`: serviços chamam `js/services/api.js` (cliente HTTP único, já pronto, desligado).
- Os JSONs do mock foram estruturados **exatamente** no formato que a API real deve devolver. A troca é transparente para as páginas.

### 1.2 Formato de erro padronizado

Todos os erros lançados pelos serviços têm a forma:

```json
{ "code": "STRING_CONSTANT", "message": "Texto para exibir ao usuário (opcional)" }
```

Códigos em `js/config/constants.js → ERROR_CODES`:

| Código                  | Quando                                                    | HTTP esperado |
|-------------------------|-----------------------------------------------------------|---------------|
| `LOGIN_INVALIDO`        | E-mail ou senha errados.                                  | 401           |
| `ACESSO_DESATIVADO`     | Usuário existe, mas `status != "ativo"`.                  | 403           |
| `SESSAO_EXPIRADA`       | Qualquer endpoint autenticado sem sessão válida.          | 401           |
| `SEM_INTERNET`          | (cliente — não vem do backend)                            | —             |
| `DOWNLOAD_FALHOU`       | Erro ao ler do Drive ou ao gerar o stream.                | 502           |
| `NAO_ENCONTRADO`        | Recurso não existe ou usuário não tem visibilidade.       | 404           |
| `DRIVE_NAO_ENCONTRADO`  | Link cadastrado no painel não resolve para um arquivo.    | 422           |
| `VALIDACAO`             | Payload inválido.                                         | 422           |

### 1.3 Cliente HTTP (`api.js`)

- `fetch` com `credentials: "include"` (cookie de sessão httpOnly esperado).
- Content-Type `application/json`.
- 401 em qualquer resposta → o frontend trata como `SESSAO_EXPIRADA`.
- Base URL configurável em `constants.js → API_BASE`.

---

## 2. Modelo de dados

Campos são os mínimos. Backend pode adicionar `createdAt`, `updatedAt`, soft-delete etc. Todos os ids podem ser UUIDs; o frontend trata como strings.

### 2.1 Linha

| Campo | Tipo | Notas |
|-------|------|-------|
| `id` | string | `"invest" | "level" | "realiza"` |
| `nome` | string | Rótulo exibido |
| `cor` | string | Hex para selos |
| `ordem` | number | |

### 2.2 Empreendimento

| Campo | Tipo | Obrigatório | Notas |
|-------|------|-------------|-------|
| `id` | string | sim | |
| `nome` | string | sim | |
| `linhaId` | string | sim | FK → Linha |
| `situacao` | `"lancamento" \| "pre_lancamento" \| "em_obras" \| null` | não | Lançamento e pré-lançamento: selo no card e na página (ordem: lançamento, pré-lançamento, demais). "em_obras": sem selo, aparece em "Andamento atual" no bloco de obra |
| `tipo` | `"casa" \| "apartamento" \| "loteamento" \| "studio" \| "sala_comercial"` \| null | não | Usado no filtro por tipo em Produtos |
| `unidades` | number | não | Total de unidades. Ainda não exibido na tela |
| `bairro` | string | não | Vazio = a tela mostra só a cidade |
| `cidade`, `uf` | string | sim | |
| `sobre` | string | não | Texto livre |
| `obra` | objeto \| `null` | não | Status da obra (ver 2.2.1). `null` = sem dados; o card não aparece |
| `previsaoEntrega` | string (date) `YYYY-MM-DD` | não | |
| `status` | `"ativo" | "inativo"` | sim | Inativos não aparecem para corretores |
| `capa` | string (url) | sim | |
| `updatedAt` | ISO datetime | sim | Base para detectar "Atualizado" |

Filtro por tipo em Produtos: `GET /empreendimentos?tipo=<casa|apartamento|loteamento|studio|sala_comercial>` (os 5 chips são fixos no front, nessa ordem, mesmo sem empreendimento no tipo).

Filtro por cidade em Produtos: `GET /empreendimentos?cidade=<Cidade|UF>` e `GET /empreendimentos/cidades` → `[{ id: "São José do Rio Preto|SP", cidade, uf, total }]`, só com empreendimentos visíveis para a sessão, ordenado por `total` desc e nome.

#### 2.2.1 Status da obra (`Empreendimento.obra`)

| Campo | Tipo | Notas |
|-------|------|-------|
| `etapas.infraestrutura` | number \| null | 0 a 100, até 2 casas decimais |
| `etapas.fundacao` | number \| null | idem |
| `etapas.estrutura` | number \| null | idem |
| `etapas.acabamento` | number \| null | idem |
| `avancoGeral` | number \| null | 0 a 100. Informado pela engenharia (não é a média das etapas). `null` esconde a linha de avanço geral |
| `atualizadoEm` | string (date) `YYYY-MM-DD` \| null | Exibido como "Atualizado em [Data]" abaixo do card |

Ordem fixa das etapas: infraestrutura, fundação, estrutura, acabamento. Etapa `null` não aparece no card.
O bloco aparece em todo empreendimento. Valor `null` é exibido como "—" (anel/barra vazios). "Andamento atual" mostra o rótulo da `situacao` (Lançamento, Pré-lançamento, Em obras); com `situacao` null a linha some.
Validação no servidor: rejeitar valores fora de 0–100 ou com mais de 2 casas decimais (`VALIDACAO`).

```json
"obra": {
  "etapas": { "infraestrutura": 32.08, "fundacao": 90, "estrutura": 32.1, "acabamento": 0.7 },
  "avancoGeral": 28.1,
  "atualizadoEm": "2026-12-15"
}
```

### 2.3 CategoriaMaterial

| Campo | Tipo |
|-------|------|
| `id` | string (slug) |
| `nome` | string |
| `descricao` | string |
| `ordem` | number |
| `exigeMes` | boolean — se `true`, o formulário exige `mesReferencia` |

### 2.4 Material

| Campo | Tipo | Obrigatório | Notas |
|-------|------|-------------|-------|
| `id` | string | sim | |
| `empreendimentoId` | string | sim | FK |
| `categoriaId` | string | sim | FK |
| `nome` | string | sim | |
| `descricao` | string | não | |
| `arquivo` | string (ref Drive) | não | `null` → "Este material ainda não está disponível." |
| `createdAt`, `updatedAt` | ISO | sim | Usados para selos "Novo" (< 7 dias desde criação, nunca atualizado) e "Atualizado" (updatedAt < 7 dias) |
| `mesReferencia` | `YYYY-MM` | só para `categoriaId = "fotos"` | |

### 2.5 FotoObra

Representa a pasta de fotos de um mês do empreendimento.

| Campo | Tipo |
|-------|------|
| `id` | string |
| `empreendimentoId` | string FK |
| `mesReferencia` | `YYYY-MM` |
| `nomePasta` | string (exibido na UI) |
| `arquivo` | string (ref Drive — pasta) |
| `createdAt`, `updatedAt` | ISO |

### 2.6 Imobiliária

| Campo | Tipo | Notas |
|-------|------|-------|
| `id`, `nome` | string | |
| `gestorComercialId` | FK → MembroEquipe | |
| `linhas` | `string[]` | linhaIds liberadas |
| `produtosEspecificos` | `string[]` | Se vazio, libera todos os empreendimentos das linhas |
| `status` | `"ativo" | "desativado"` | |

### 2.7 Corretor

| Campo | Tipo |
|-------|------|
| `id`, `nome`, `email` | string |
| `imobiliariaId` | FK |
| `status` | `"ativo" | "desativado"` |
| `lastLoginAt` | ISO `|` null |

### 2.8 MembroEquipe

| Campo | Tipo | Notas |
|-------|------|-------|
| `id`, `nome`, `email` | string | |
| `perfilBase` | `"admin" | "gestor_comercial" | "marketing"` | |
| `perfil` | string | igual ao perfilBase; preserva histórico se o nome mudar |
| `permissions` | `Permissao` | ver 2.9 |
| `status` | string | |

### 2.9 Permissao (por membro)

```jsonc
{
  "empreendimentos": "sem_acesso" | "ver" | "editar",
  "materiais":       "sem_acesso" | "ver" | "editar",
  "comunicados":     "sem_acesso" | "ver" | "editar",
  "agenda":          "sem_acesso" | "ver" | "editar",
  "imobiliarias":    "sem_acesso" | "ver" | "editar",
  "equipe":          "sem_acesso" | "ver" | "editar",
  "uso":             "sem_acesso" | "ver" | "editar"
}
```

Perfis-base sugeridos (preenchimento inicial — podem ser ajustados por membro):

- **admin** → tudo "editar".
- **gestor_comercial** → comunicados/agenda/imobiliárias/uso = editar; empreendimentos/materiais = ver; equipe = sem_acesso.
- **marketing** → empreendimentos/materiais/comunicados/agenda = editar; imobiliárias/uso = ver; equipe = sem_acesso.

### 2.10 Comunicado

| Campo | Tipo | Obrigatório | Notas |
|-------|------|-------------|-------|
| `id`, `titulo`, `categoria`, `texto` | string | sim | Categoria: `"Comercial" | "Obra" | "Eventos" | "Institucional"` |
| `anexo` | string (ref Drive) | não | |
| `importancia` | `"normal" | "importante" | "critico"` | sim | |
| `enviarPara` | `"todas"` ou `imobiliariaId[]` | sim | |
| `publishedAt` | ISO | sim | |
| `saiDoArEm` | ISO `|` null | não | Depois dessa data, some para o corretor |
| `criadoPor` | FK MembroEquipe | sim | |

### 2.11 LeituraComunicado

| Campo | Tipo |
|-------|------|
| `id`, `comunicadoId`, `corretorId` | string |
| `abertoEm` | ISO (criado ao abrir o comunicado) |
| `confirmadoEm` | ISO (preenchido ao clicar "Li e entendi") `|` null |

### 2.12 Compromisso

| Campo | Tipo | Notas |
|-------|------|-------|
| `id`, `titulo`, `descricao` | string | |
| `tipo` | `"treinamento" | "plantao" | "lancamento" | "evento" | "prazo"` | |
| `data` | `YYYY-MM-DD` | |
| `hora` | `HH:MM` | 24h |
| `localOuLink` | string | |
| `imobiliariasConvidadas` | `imobiliariaId[]` | Vazio = todos (exceto `treinamento`, que exige convite) |
| `lembrete` | `"1d" | "1h" | "none"` | |
| `publishedAt` | ISO | |
| `criadoPor` | FK | |

### 2.13 Notificacao

| Campo | Tipo | Notas |
|-------|------|-------|
| `id`, `corretorId` | string | |
| `tipo` | `"novo_comunicado" | "comunicado_critico" | "material_atualizado" | "fotos_obra" | "novo_compromisso" | "convite_treinamento" | "lembrete_vespera" | "lembrete_dia"` | |
| `payload` | object | Varia por tipo (ver 7) |
| `link` | string (rota) | |
| `createdAt` | ISO | |
| `lidaEm` | ISO `|` null | |

### 2.14 Eventos (telemetria)

- `EventoAcesso`: `{ id, corretorId, at }`
- `EventoDownload`: `{ id, corretorId, materialId, materialVersao (updatedAt do material no download), at }`

---

## 3. Contrato da API

Agrupado por módulo. Rota base recomendada: `/api`. Métodos ausentes podem ser inferidos por analogia.

### 3.1 Autenticação `/auth`

| Método | Rota | Body | Resposta |
|--------|------|------|----------|
| POST | `/auth/login` | `{ email, password }` | `{ user }` + cookie httpOnly |
| POST | `/auth/logout` | — | 204 |
| POST | `/auth/esqueci-senha` | `{ email }` | 204 (sempre, para não enumerar contas) |
| POST | `/auth/criar-senha` | `{ token, password }` | 204 |
| GET  | `/auth/me` | — | `User` (ver 2.7/2.8) |

### 3.2 Empreendimentos `/empreendimentos`

- `GET /empreendimentos?linha=&busca=` → `Empreendimento[]` (já filtrado pelas regras de visibilidade).
- `GET /empreendimentos/:id` → `Empreendimento` ou 404.
- `GET /empreendimentos/linhas` → `Linha[]` liberadas para a sessão.
- `GET /empreendimentos/atualizacao-recente` → `string[]` (ids de empreendimentos com algum material atualizado nos últimos 7 dias).

### 3.3 Materiais `/empreendimentos/:id/materiais`, `/materiais`

- `GET /empreendimentos/:id/materiais` → array `{ categoriaId, categoria, material | null, disponivel, selos: ["novo"?|"atualizado"?] }`. Sempre devolve uma linha por categoria.
- `GET /materiais/recentes?limite=5` → `{ material, categoria, empreendimento }[]` para o bloco "Atualizados recentemente" do Início.
- `GET /materiais/:id/download` → **stream do arquivo (pasta inteira como .zip)**. Backend:
  1. Valida visibilidade (corretor pode ver o empreendimento?).
  2. Registra `EventoDownload` com `materialVersao = material.updatedAt`.
  3. Retorna o arquivo (pastas como `.zip`). Erro 502 com `code: DOWNLOAD_FALHOU`.

#### 3.3.1 Navegação de pastas (arquivos individuais)

Quando o material cadastrado é uma pasta do Drive (ex.: fotos de obra, posts, 3D, vídeos), o portal permite abrir a pasta e baixar **arquivos individuais**.

- `GET /materiais/:id/arquivos` → lista do conteúdo da pasta:
  ```json
  [
    {
      "id": "a-f01-1",
      "nome": "IMG_2041.jpg",
      "tipo": "image/jpeg",
      "tamanho": 2341234,
      "updatedAt": "2026-10-30T09:12:00-03:00"
    }
  ]
  ```
  Backend:
  1. Valida visibilidade.
  2. Lista o Drive pela conta de serviço.
  3. Retorna ordenado (sugestão: `updatedAt` desc).
  4. Opcional: miniatura (`thumbnailUrl`) para `image/*` usando a thumbnail do Drive.

- `GET /materiais/:id/arquivos/:arquivoId/download` → stream do arquivo individual.
  - Mesmas validações do download da pasta inteira.
  - Registra `EventoDownload` com granularidade de arquivo (`arquivoId` no evento para métricas finas).

> Para a listagem de **fotos de obra** usamos o mesmo contrato apontando para o id da foto-pasta (`fotoObraId` = pasta mensal). Backend pode expor ambos `GET /materiais/:id/arquivos` e `GET /fotos-obra/:id/arquivos` apontando para a mesma implementação, ou unificar na rota de materiais se os ids forem globais.

### 3.4 Fotos de obra

- `GET /empreendimentos/:id/fotos-obra` → `FotoObra[]` (desc por `mesReferencia`).
- `GET /fotos-obra/:id/download` → stream `.zip`.

### 3.5 Comunicados

- `GET /comunicados?categoria=&soNaoLidos=` → `Comunicado[]` (filtrado por imobiliária, desc por `publishedAt`, excluídos os expirados por `saiDoArEm`). Cada item vem com `lido`, `abertoEm`, `confirmadoEm`.
- `GET /comunicados/importantes?limite=3` → `Comunicado[]` só com `importancia != "normal"` (para o Início).
- `GET /comunicados/:id` → `Comunicado`. **Backend** deve registrar `abertoEm` da LeituraComunicado nesta chamada.
- `POST /comunicados/:id/confirmar-leitura` → preenche `confirmadoEm` → `{ confirmadoEm }`.

### 3.6 Agenda

- `GET /agenda?tipo=&periodo=futuros|passados|todos` → `Compromisso[]` filtrado. Backend adiciona `convite: true` quando tipo = treinamento e imobiliária da sessão foi convidada.
- `GET /agenda/:id` → `Compromisso`.
- `GET /agenda/proximos?limite=3` → próximos 3 compromissos.

### 3.7 Notificações

- `GET /notificacoes` → `Notificacao[]` do corretor atual (vazio para login de imobiliária/equipe FAJ).
- `GET /notificacoes/nao-lidas/contagem` → `number`.
- `POST /notificacoes/:id/ler` → `{ lidaEm }`.
- `POST /notificacoes/marcar-todas-lidas` → `{ afetadas }`.

### 3.8 Painel de gestão `/gestao/*`

Todos os endpoints exigem perfil equipe FAJ e, para cada módulo, permissão `ver` (listar/obter) ou `editar` (criar/atualizar/desativar).

- `/gestao/empreendimentos` — CRUD completo. `POST` valida nome + linhaId.
- `/gestao/materiais` — CRUD. `POST` valida empreendimentoId + categoriaId + nome. Para `categoriaId = "fotos"` exige `mesReferencia`. Opção "Avisar os corretores" dispara notificações `material_atualizado` para corretores visíveis.
- `/gestao/comunicados` — CRUD. Publicar dispara notificações `novo_comunicado` ou `comunicado_critico` para corretores das imobiliárias em `enviarPara`.
- `/gestao/agenda` — CRUD. Treinamento sem `imobiliariasConvidadas` → 422 `VALIDACAO` com message "Escolha pelo menos uma imobiliária para publicar o treinamento." Publicar dispara `convite_treinamento` para convidados e `novo_compromisso` para os demais.
- `/gestao/imobiliarias` — CRUD. `POST /gestao/corretores` (enviar convite) dispara e-mail de boas-vindas com link de criar senha (1h).
- `/gestao/equipe` — CRUD. `PATCH /gestao/equipe/:id/permissoes` substitui as permissões. Enviar convite manda o e-mail de equipe.
- `/gestao/uso?periodo=7|30|90&imobiliaria=&linha=&empreendimento=` → ver 9.
- `/gestao/catalogos` → dropdowns (`linhas`, `categorias`, `empreendimentos`, `imobiliarias`) para os formulários.

---

## 4. Autenticação e sessão

- **Cookie httpOnly** de sessão, SameSite=Lax, Secure em produção.
- **Token de criar senha** (convite + redefinição): link válido por **1 hora** (ver copy do PDF). Token de convite inicial pode ser mais longo (sugestão: 7 dias) — a definir.
- 401 em qualquer endpoint autenticado → frontend mostra "Sua sessão expirou. Entre de novo para continuar." (ERROS.sessaoExpirada).
- 403 com `code: "ACESSO_DESATIVADO"` → "Seu acesso está desativado. Fale com a equipe comercial FAJ."

---

## 5. Regras de visibilidade (replicar no backend)

O frontend aplica estas regras em `js/services/_scope.js`. **Segurança real é do backend** — todas precisam ser reaplicadas no servidor:

1. **Empreendimentos**: um corretor/imobiliária só vê empreendimentos cujo `linhaId` esteja em `imobiliaria.linhas`. Se `imobiliaria.produtosEspecificos` não estiver vazio, filtra ainda mais para esses ids. Corretores nunca veem empreendimentos `inativo`.
2. **Materiais e fotos de obra**: visíveis se o `empreendimentoId` passa na regra 1.
3. **Download**: além de visibilidade, backend registra `EventoDownload`.
4. **Comunicados**: visíveis se `enviarPara = "todas"` ou se `imobiliaria.id ∈ enviarPara`. Se `saiDoArEm` já passou, não listar.
5. **Compromissos**: para tipo `treinamento`, visível SÓ se `imobiliaria.id ∈ imobiliariasConvidadas`. Para os outros tipos, `imobiliariasConvidadas` vazio = visível a todos; caso contrário, segue a lista.
6. **Notificações**: só do próprio `corretorId`. Login de imobiliária e equipe FAJ não têm notificações próprias (podem ser adicionadas no futuro).
7. **Painel**: equipe FAJ tem acesso ao módulo quando `permissions[modulo] != "sem_acesso"`. Rotas devolvem 403 caso contrário.

---

## 6. Integração com Google Drive

- No painel, campo "Arquivo no Drive" recebe link do arquivo **ou** da pasta.
- Backend extrai o id, valida:
  - Arquivo inexistente → 422 `DRIVE_NAO_ENCONTRADO` → "Não encontramos este arquivo no Drive. Confira o link."
- Download via endpoint do portal (nunca link direto do Drive).
- Pastas (fotos de obra) são entregues como `.zip` gerado on-the-fly ou cacheado.
- Recomendações: conta de serviço do Google com acesso só às pastas necessárias; cache de metadados (nome, tamanho, mimetype) para a listagem; limite por IP para evitar abuso.

---

## 7. Notificações: matriz evento × modelo

| Evento                                                        | Modelo                 | Destinatários                                       | Payload                                 |
|---------------------------------------------------------------|------------------------|-----------------------------------------------------|-----------------------------------------|
| Comunicado publicado (`importancia != "critico"`)             | `novo_comunicado`      | Corretores das imobiliárias em `enviarPara`        | `{ titulo }`                            |
| Comunicado publicado (`importancia = "critico"`)              | `comunicado_critico`   | Idem                                                | `{ titulo }`                            |
| Material criado ou atualizado com flag "Avisar os corretores" | `material_atualizado`  | Corretores que veem o empreendimento               | `{ categoria, empreendimento }`         |
| Fotos de obra do mês cadastradas                              | `fotos_obra`           | Corretores que veem o empreendimento               | `{ mes, empreendimento }`               |
| Compromisso criado (não treinamento)                          | `novo_compromisso`     | Corretores das imobiliárias (todas ou convidadas)   | `{ titulo, data }`                      |
| Treinamento criado                                            | `convite_treinamento`  | Corretores das imobiliárias convidadas              | `{ titulo, data }`                      |
| Lembrete D-1 (compromisso com `lembrete = "1d"`)              | `lembrete_vespera`     | Destinatários do compromisso                        | `{ titulo, hora }`                      |
| Lembrete H-1 (compromisso com `lembrete = "1h"`)              | `lembrete_dia`         | Destinatários do compromisso                        | `{ titulo, hora }`                      |

Lembretes exigem um scheduler (sugestão: job a cada 5 min escaneando `compromissos` para os próximos 24h/1h).

---

## 8. E-mails

Copy final no PDF. Precisam de template HTML + versão texto plano.

- **Boas-vindas / convite (corretor)** — assunto "Seu acesso ao Portal FAJ Corretores".
- **Boas-vindas / convite (equipe)** — mesma copy, segunda frase troca para "Você foi adicionado(a) à equipe de gestão do portal."
- **Redefinição de senha** — assunto "Redefina sua senha do Portal FAJ Corretores". Link vale 1h.

Remetente, SPF/DKIM e provedor (SES, Resend, etc.): a definir com TI.

---

## 9. Métricas de "Uso do portal"

Endpoint único: `GET /gestao/uso?periodo=7|30|90&imobiliaria=&linha=&empreendimento=`. Resposta (ver `services/uso.js` para o cálculo exato):

```json
{
  "filtros": { "periodo": "30", "...": "..." },
  "indicadores": {
    "corretoresAtivos": 18,
    "totalCorretores": 24,
    "nuncaAcessaramCount": 2,
    "sem15DiasCount": 3
  },
  "nuncaAcessaram": [{ "id": "c-005", "nome": "...", "email": "...", "imobiliariaNome": "...", "lastLoginAt": null }],
  "sem15Dias":      [{ "id": "c-004", "nome": "...", "email": "...", "imobiliariaNome": "...", "lastLoginAt": "..." }],
  "maisBaixados":   [{ "materialId": "...", "materialNome": "...", "empreendimentoId": "...", "empreendimentoNome": "...", "downloads": 12 }],
  "semDownload":    [{ "materialId": "...", "materialNome": "...", "empreendimentoId": "...", "empreendimentoNome": "..." }],
  "versaoMaisRecente": [{ "materialId": "...", "materialNome": "...", "totalCorretoresEscopo": 24, "corretoresComVersaoAtual": 9 }],
  "imobsSemAcesso": [{ "id": "im-04", "nome": "Nova Era Imóveis" }],
  "leituraComunicados": [{ "comunicadoId": "...", "titulo": "...", "importancia": "critico", "visualizou": 20, "confirmou": 17, "requerConfirmacao": true }]
}
```

Definições:

- **Corretores ativos**: corretores no escopo com ≥ 1 `EventoAcesso` no período.
- **Nunca acessaram**: corretores no escopo com nenhum `EventoAcesso` histórico e `lastLoginAt` vazio.
- **Sem acesso há 15 dias**: corretores no escopo com `lastLoginAt` mais de 15 dias atrás.
- **Mais baixados**: materiais no escopo com mais `EventoDownload` no período (top 10).
- **Sem download**: materiais no escopo (com arquivo) sem nenhum download no período.
- **Versão mais recente**: para cada material, quantos corretores (no escopo) baixaram a versão cuja `materialVersao = material.updatedAt`.
- **Imobiliárias sem acesso**: imobiliárias cujos corretores (no escopo) não geraram nenhum `EventoAcesso` no período.
- **Leitura de comunicados**: por comunicado, `visualizou` (count de LeituraComunicado) e `confirmou` (count de `confirmadoEm != null`). Top 10 por visualização.

---

## 10. Checklist de integração por tela

Para cada tela, o backend precisa entregar os endpoints listados. Sem esses endpoints o portal continua rodando em modo mock (`USE_MOCK = true`).

### Tela 1 — Login / 1.1 / 1.2
- [ ] `POST /auth/login` → `User` + cookie httpOnly. Erros: `LOGIN_INVALIDO` (401), `ACESSO_DESATIVADO` (403).
- [ ] `POST /auth/esqueci-senha` → 204.
- [ ] `POST /auth/criar-senha` → 204. Erro: `VALIDACAO` (422) com `message`.
- [ ] `GET /auth/me` → `User`.
- [ ] `POST /auth/logout` → 204.

### Tela 2 — Início
- [ ] `GET /empreendimentos` (filtro invisível pela sessão) para o bloco "Seus produtos".
- [ ] `GET /empreendimentos/atualizacao-recente` → ids dos empreendimentos com material atualizado nos últimos 7 dias.
- [ ] `GET /comunicados/importantes?limite=3`.
- [ ] `GET /agenda/proximos?limite=3`.
- [ ] `GET /materiais/recentes?limite=5`.
- [ ] Saudação usa `GET /auth/me` → `nome`.

### Tela 3 — Notificações
- [ ] `GET /notificacoes` → `Notificacao[]`.
- [ ] `GET /notificacoes/nao-lidas/contagem` → `number` (badge do sino).
- [ ] `POST /notificacoes/:id/ler`.
- [ ] `POST /notificacoes/marcar-todas-lidas`.
- [ ] Modelos cobertos: `novo_comunicado`, `comunicado_critico`, `material_atualizado`, `fotos_obra`, `novo_compromisso`, `convite_treinamento`, `lembrete_vespera`, `lembrete_dia`.

### Tela 4 — Produtos
- [ ] `GET /empreendimentos?linha=&busca=` com filtros server-side.
- [ ] `GET /empreendimentos/linhas` → linhas liberadas (frontend esconde filtro se vier só 1).

### Tela 5 — Página do empreendimento
- [ ] `GET /empreendimentos/:id` → `Empreendimento`. 404 se fora do escopo.
- [ ] `GET /empreendimentos/:id/materiais` → `{ categoriaId, categoria, material|null, disponivel, selos }[]` (uma linha por categoria conhecida).
- [ ] `GET /empreendimentos/:id/fotos-obra`.
- [ ] `GET /materiais/:id/download` → stream (registra `EventoDownload`).
- [ ] `GET /fotos-obra/:id/download` → stream `.zip`.

### Tela 6 — Comunicados
- [ ] `GET /comunicados?categoria=&soNaoLidos=`.
- [ ] `GET /comunicados/:id` → **registra `abertoEm`** da `LeituraComunicado`.
- [ ] `POST /comunicados/:id/confirmar-leitura` → preenche `confirmadoEm`.

### Tela 7 — Agenda
- [ ] `GET /agenda?tipo=&periodo=`.
- [ ] `GET /agenda/:id`. Backend adiciona `convite: true` quando aplicável.
- [ ] `GET /agenda/proximos?limite=3` (compartilhado com Início).
- [ ] Botão "Adicionar ao meu calendário" gera `.ics` no cliente, não requer backend.

### Tela 8 — Meu perfil
- [ ] Dados vêm de `GET /auth/me` + nome do gestor comercial responsável (ver pendência PRODUTO).
- [ ] "Alterar senha" redireciona para o fluxo da Tela 1.2.
- [ ] "Sair" chama `POST /auth/logout`.

### Painel de gestão — Empreendimentos
- [ ] `GET /gestao/empreendimentos`, `GET /:id`, `POST`, `PATCH /:id`, `POST /:id/desativar`.
- [ ] Validação: `nome` e `linhaId` obrigatórios.
- [ ] Desativar não apaga — soft delete via `status: "inativo"`.

### Painel de gestão — Materiais
- [ ] CRUD completo + `GET /gestao/catalogos` (empreendimentos, categorias para dropdowns).
- [ ] Validação: `empreendimentoId`, `categoriaId`, `nome`, `arquivo` obrigatórios. `mesReferencia` só para `categoriaId = "fotos"`.
- [ ] Opção "Avisar os corretores sobre esta atualização" dispara notificação `material_atualizado`.
- [ ] Ao cadastrar, backend valida link do Drive (ver seção 6).

### Painel de gestão — Comunicados
- [ ] CRUD. Publicação dispara `novo_comunicado` ou `comunicado_critico` para corretores em `enviarPara`.
- [ ] `enviarPara = "todas"` ou `string[]` de `imobiliariaId`.
- [ ] `saiDoArEm`: após essa data, comunicado some para o corretor.

### Painel de gestão — Agenda
- [ ] CRUD. Treinamento sem `imobiliariasConvidadas` → 422 `VALIDACAO` com message "Escolha pelo menos uma imobiliária para publicar o treinamento."
- [ ] Publicação dispara `convite_treinamento` (treinamento) ou `novo_compromisso` (outros tipos).
- [ ] Lembretes: scheduler envia `lembrete_vespera` (D-1) e `lembrete_dia` (H-1) conforme campo `lembrete`.

### Painel de gestão — Imobiliárias e corretores
- [ ] CRUD para `/gestao/imobiliarias` e `/gestao/corretores`.
- [ ] `POST /gestao/corretores` = enviar convite → dispara e-mail de boas-vindas.
- [ ] Desativar: diálogo frontend pede confirmação; backend aplica soft delete.

### Painel de gestão — Equipe e permissões
- [ ] CRUD para `/gestao/equipe`.
- [ ] `PATCH /gestao/equipe/:id/permissoes` substitui o objeto `permissions`.
- [ ] Perfis-base ("Administrador geral", "Gestor comercial", "Marketing") só preenchem valores iniciais — permissões são salvas/lidas por membro.

### Painel de gestão — Uso do portal
- [ ] `GET /gestao/uso?periodo=7|30|90&imobiliaria=&linha=&empreendimento=` → payload descrito na seção 9.
- [ ] Depende de `EventoAcesso`, `EventoDownload` e `LeituraComunicado` estarem sendo registrados corretamente.

---

## 11. Como virar a chave para API real

1. Backend disponível em `http://seu-dominio.com/api` (ou `/api` no mesmo host).
2. Em `js/config/constants.js`:
   ```js
   export const USE_MOCK = false;
   export const API_BASE = "/api"; // ou URL completa
   ```
3. Garantir que o cookie de sessão é entregue em todas as requisições (`credentials: "include"` já está em `api.js`).
4. Rodar os testes de smoke por tela usando o checklist acima.
5. Os mocks continuam no código e podem ser reativados a qualquer momento para debug — não precisam ser removidos.

---

## 12. Exemplos de request/response

### POST /auth/login
```json
// Request
POST /api/auth/login
{ "email": "camila@vitrineimoveis.com.br", "password": "faj12345" }

// Response 200
{
  "id": "c-001",
  "nome": "Camila Santos",
  "email": "camila@vitrineimoveis.com.br",
  "perfil": "corretor",
  "imobiliaria": { "id": "im-01", "nome": "Vitrine Imóveis", "linhas": ["invest"], "produtosEspecificos": [] },
  "permissions": null
}

// Response 401 (login inválido)
{ "code": "LOGIN_INVALIDO" }

// Response 403 (desativado)
{ "code": "ACESSO_DESATIVADO" }
```

### GET /empreendimentos
```json
// Response 200
[
  {
    "id": "emp-01",
    "nome": "Residencial Aurora Jardins",
    "linhaId": "invest",
    "bairro": "Setor Bueno",
    "cidade": "Goiânia",
    "uf": "GO",
    "sobre": "Apartamentos de 2 e 3 quartos...",
    "previsaoEntrega": "2027-09-30",
    "obra": {
      "etapas": { "infraestrutura": 100, "fundacao": 100, "estrutura": 64.5, "acabamento": 0 },
      "avancoGeral": 58.2,
      "atualizadoEm": "2026-10-31"
    },
    "status": "ativo",
    "capa": "https://cdn.faj.com.br/empreendimentos/aurora.jpg",
    "updatedAt": "2026-11-02T10:30:00-03:00"
  }
]
```

### GET /empreendimentos/:id/materiais
```json
// Response 200
[
  {
    "categoriaId": "book",
    "categoria": { "id": "book", "nome": "Book", "descricao": "Apresentação completa do empreendimento.", "ordem": 1, "exigeMes": false },
    "material": {
      "id": "mat-001",
      "empreendimentoId": "emp-01",
      "categoriaId": "book",
      "nome": "Book Aurora Jardins",
      "arquivo": "drive://aurora/book.pdf",
      "createdAt": "2026-07-01T10:00:00-03:00",
      "updatedAt": "2026-11-04T10:00:00-03:00"
    },
    "disponivel": true,
    "selos": ["atualizado"]
  },
  {
    "categoriaId": "videos",
    "categoria": { "id": "videos", "nome": "Vídeos", "descricao": "...", "ordem": 5, "exigeMes": false },
    "material": null,
    "disponivel": false,
    "selos": []
  }
]
```

### GET /materiais/:id/download
```
// Response 200
Content-Type: application/pdf  (ou do tipo real do arquivo)
Content-Disposition: attachment; filename="book-aurora-jardins.pdf"
Body: <stream do arquivo>

// Response 502 (falha ao ler do Drive)
{ "code": "DOWNLOAD_FALHOU" }

// Response 422 (link do Drive inválido no cadastro)
{ "code": "DRIVE_NAO_ENCONTRADO" }
```

### GET /notificacoes
```json
[
  {
    "id": "n-001",
    "corretorId": "c-002",
    "tipo": "comunicado_critico",
    "payload": { "titulo": "Treinamento obrigatório de LGPD" },
    "link": "/comunicados/com-02",
    "createdAt": "2026-11-01T10:00:00-03:00",
    "lidaEm": null
  }
]
```

### GET /gestao/uso?periodo=30
Ver seção 9 para o payload completo.
