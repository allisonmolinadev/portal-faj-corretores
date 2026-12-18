/**
 * Materiais de exemplo.
 *
 * Datas calibradas com a data "hoje" fixada em 2026-11-06:
 *   - updatedAt < 7 dias atrás → selo "Atualizado"
 *   - createdAt < 7 dias atrás e primeira publicação → selo "Novo"
 *   - `arquivo = null` → "Este material ainda não está disponível."
 *
 * Book e 3D são reais (ver bloco no fim da lista e js/mock/arquivos-reais.js).
 * Posts e vídeos continuam de exemplo.
 */

const T = (iso) => iso;

export const MATERIAIS = [
  // SoHo Business (invest)
  { id: "mat-003", empreendimentoId: "emp-01", categoriaId: "posts",  nome: "Posts SoHo Business — novembro",      descricao: null, arquivo: "drive://aurora/posts-nov.zip",    createdAt: T("2026-11-01T10:00:00-03:00"), updatedAt: T("2026-11-01T10:00:00-03:00") },
  { id: "mat-004", empreendimentoId: "emp-01", categoriaId: "videos", nome: "Vídeo tour SoHo Business",            descricao: null, arquivo: "drive://aurora/tour.mp4",         createdAt: T("2026-09-15T10:00:00-03:00"), updatedAt: T("2026-09-15T10:00:00-03:00") },

  // SoHo Square (invest)
  { id: "mat-012", empreendimentoId: "emp-02", categoriaId: "posts",  nome: "Posts SoHo Square — lançamento",   descricao: null, arquivo: "drive://mirante/posts.zip",       createdAt: T("2026-10-05T10:00:00-03:00"), updatedAt: T("2026-10-05T10:00:00-03:00") },
  { id: "mat-013", empreendimentoId: "emp-02", categoriaId: "videos", nome: "Teaser SoHo Square",               descricao: null, arquivo: null,                              createdAt: T("2026-06-20T10:00:00-03:00"), updatedAt: T("2026-06-20T10:00:00-03:00") },

  // Residencial Vernazza (level)
  { id: "mat-021", empreendimentoId: "emp-03", categoriaId: "posts",  nome: "Posts Residencial Vernazza",          descricao: null, arquivo: "drive://serrana/posts.zip",       createdAt: T("2026-08-15T10:00:00-03:00"), updatedAt: T("2026-08-15T10:00:00-03:00") },
  { id: "mat-022", empreendimentoId: "emp-03", categoriaId: "videos", nome: "Depoimentos de moradores",     descricao: null, arquivo: "drive://serrana/depoimentos.mp4", createdAt: T("2026-09-20T10:00:00-03:00"), updatedAt: T("2026-09-20T10:00:00-03:00") },

  // Residencial Treviso (level)
  { id: "mat-032", empreendimentoId: "emp-04", categoriaId: "posts",  nome: "Posts Residencial Treviso — outubro",    descricao: null, arquivo: "drive://terra/posts-out.zip",     createdAt: T("2026-10-01T10:00:00-03:00"), updatedAt: T("2026-10-01T10:00:00-03:00") },

  // Residencial Padova (level)
  { id: "mat-042", empreendimentoId: "emp-05", categoriaId: "posts",  nome: "Posts Residencial Padova — pré-entrega",descricao: null, arquivo: "drive://boulevard/posts-pre.zip", createdAt: T("2026-11-03T10:00:00-03:00"), updatedAt: T("2026-11-03T10:00:00-03:00") },
  { id: "mat-043", empreendimentoId: "emp-05", categoriaId: "videos", nome: "Vídeo acabamento Residencial Padova",    descricao: null, arquivo: "drive://boulevard/acab.mp4",      createdAt: T("2026-10-15T10:00:00-03:00"), updatedAt: T("2026-10-15T10:00:00-03:00") },

  // Residencial Cremona (level)
  { id: "mat-082", empreendimentoId: "emp-09", categoriaId: "posts",  nome: "Posts Residencial Cremona — setembro",  descricao: null, arquivo: "drive://serraazul/posts-set.zip", createdAt: T("2026-09-05T10:00:00-03:00"), updatedAt: T("2026-09-05T10:00:00-03:00") },

  // Book e 3D reais (Z:\01 - Estrutura NOVA, levantados em 18/12/2026).
  // Book: versão completa mais leve. 3D: renders finais/humanizados, sem duplicatas.
  // Sem book: Residencial Padova, Residencial Piavon e SoHo Smart.
  { id: "mat-001", empreendimentoId: "emp-01", categoriaId: "book",   nome: "SoHo Business - Book Técnico v3", descricao: null, arquivo: "drive://soho-business/book.pdf", createdAt: T("2026-06-24T09:25:32-03:00"), updatedAt: T("2026-06-24T09:25:32-03:00") },
  { id: "mat-002", empreendimentoId: "emp-01", categoriaId: "tres_d", nome: "3D SoHo Business", descricao: null, arquivo: "drive://soho-business/3d/", createdAt: T("2026-03-25T14:46:24-03:00"), updatedAt: T("2026-11-30T15:22:28-03:00") },
  { id: "mat-010", empreendimentoId: "emp-02", categoriaId: "book",   nome: "SoHo Square - Book Técnico", descricao: null, arquivo: "drive://soho-square/book.pdf", createdAt: T("2026-03-11T09:44:22-03:00"), updatedAt: T("2026-03-11T09:44:22-03:00") },
  { id: "mat-011", empreendimentoId: "emp-02", categoriaId: "tres_d", nome: "3D SoHo Square", descricao: null, arquivo: "drive://soho-square/3d/", createdAt: T("2025-09-10T09:09:31-03:00"), updatedAt: T("2026-03-10T16:33:19-03:00") },
  { id: "mat-020", empreendimentoId: "emp-03", categoriaId: "book",   nome: "Book de Vendas - Residencial Vernazza v1", descricao: null, arquivo: "drive://residencial-vernazza/book.pdf", createdAt: T("2025-11-10T08:53:49-03:00"), updatedAt: T("2025-11-10T08:53:49-03:00") },
  { id: "mat-t03", empreendimentoId: "emp-03", categoriaId: "tres_d", nome: "3D Residencial Vernazza", descricao: null, arquivo: "drive://residencial-vernazza/3d/", createdAt: T("2025-10-16T15:55:19-03:00"), updatedAt: T("2025-11-07T14:48:00-03:00") },
  { id: "mat-030", empreendimentoId: "emp-04", categoriaId: "book",   nome: "Book de Vendas - Residencial Treviso v2.0 - compactado", descricao: null, arquivo: "drive://residencial-treviso/book.pdf", createdAt: T("2025-07-22T14:10:40-03:00"), updatedAt: T("2025-07-22T14:10:40-03:00") },
  { id: "mat-031", empreendimentoId: "emp-04", categoriaId: "tres_d", nome: "3D Residencial Treviso", descricao: null, arquivo: "drive://residencial-treviso/3d/", createdAt: T("2025-03-20T09:18:55-03:00"), updatedAt: T("2025-06-30T08:57:32-03:00") },
  { id: "mat-041", empreendimentoId: "emp-05", categoriaId: "tres_d", nome: "3D Residencial Padova", descricao: null, arquivo: "drive://residencial-padova/3d/", createdAt: T("2024-12-11T11:28:16-03:00"), updatedAt: T("2025-03-19T22:48:42-03:00") },
  { id: "mat-b06", empreendimentoId: "emp-06", categoriaId: "book",   nome: "Residencial Nápoles - Book de Vendas v1.0", descricao: null, arquivo: "drive://residencial-napoles/book.pdf", createdAt: T("2026-05-26T16:17:02-03:00"), updatedAt: T("2026-05-26T16:17:02-03:00") },
  { id: "mat-t06", empreendimentoId: "emp-06", categoriaId: "tres_d", nome: "3D Residencial Nápoles", descricao: null, arquivo: "drive://residencial-napoles/3d/", createdAt: T("2023-04-14T10:42:45-03:00"), updatedAt: T("2026-05-07T10:20:39-03:00") },
  { id: "mat-b07", empreendimentoId: "emp-07", categoriaId: "book",   nome: "Residencial Pádua - Book de Vendas v1.0", descricao: null, arquivo: "drive://residencial-padua/book.pdf", createdAt: T("2026-05-26T16:18:27-03:00"), updatedAt: T("2026-05-26T16:18:27-03:00") },
  { id: "mat-t07", empreendimentoId: "emp-07", categoriaId: "tres_d", nome: "3D Residencial Pádua", descricao: null, arquivo: "drive://residencial-padua/3d/", createdAt: T("2023-04-14T10:42:45-03:00"), updatedAt: T("2026-06-15T12:08:09-03:00") },
  { id: "mat-070", empreendimentoId: "emp-08", categoriaId: "book",   nome: "Book Técnico - SoHo Boa Vista", descricao: null, arquivo: "drive://soho-boa-vista/book.pdf", createdAt: T("2025-07-08T10:33:15-03:00"), updatedAt: T("2025-07-08T10:33:15-03:00") },
  { id: "mat-071", empreendimentoId: "emp-08", categoriaId: "tres_d", nome: "3D SoHo Boa Vista", descricao: null, arquivo: "drive://soho-boa-vista/3d/", createdAt: T("2025-06-24T16:11:18-03:00"), updatedAt: T("2025-08-09T15:25:16-03:00") },
  { id: "mat-080", empreendimentoId: "emp-09", categoriaId: "book",   nome: "Book de Vendas - Residencial Cremona", descricao: null, arquivo: "drive://residencial-cremona/book.pdf", createdAt: T("2024-10-09T10:43:51-03:00"), updatedAt: T("2024-10-09T10:43:51-03:00") },
  { id: "mat-081", empreendimentoId: "emp-09", categoriaId: "tres_d", nome: "3D Residencial Cremona", descricao: null, arquivo: "drive://residencial-cremona/3d/", createdAt: T("2023-04-14T10:42:45-03:00"), updatedAt: T("2024-11-01T17:36:39-03:00") },
  { id: "mat-090", empreendimentoId: "emp-10", categoriaId: "book",   nome: "Book de Vendas - Residencial Vetorasso - compactado", descricao: null, arquivo: "drive://residencial-vetorasso/book.pdf", createdAt: T("2025-07-17T16:51:50-03:00"), updatedAt: T("2025-07-17T16:51:50-03:00") },
  { id: "mat-t10", empreendimentoId: "emp-10", categoriaId: "tres_d", nome: "3D Residencial Vetorasso", descricao: null, arquivo: "drive://residencial-vetorasso/3d/", createdAt: T("2025-06-27T14:03:31-03:00"), updatedAt: T("2025-07-04T09:01:42-03:00") },
  { id: "mat-b11", empreendimentoId: "emp-11", categoriaId: "book",   nome: "Book Técnico - SoHo JK", descricao: null, arquivo: "drive://soho-jk/book.pdf", createdAt: T("2025-04-23T16:30:42-03:00"), updatedAt: T("2025-04-23T16:30:42-03:00") },
  { id: "mat-t11", empreendimentoId: "emp-11", categoriaId: "tres_d", nome: "3D SoHo JK", descricao: null, arquivo: "drive://soho-jk/3d/", createdAt: T("2025-04-03T08:44:57-03:00"), updatedAt: T("2025-04-09T11:16:29-03:00") },
  { id: "mat-b12", empreendimentoId: "emp-12", categoriaId: "book",   nome: "Book Tecnico-Vista9-v2", descricao: null, arquivo: "drive://vista9/book.pdf", createdAt: T("2024-03-21T16:45:59-03:00"), updatedAt: T("2024-03-21T16:45:59-03:00") },
  { id: "mat-t12", empreendimentoId: "emp-12", categoriaId: "tres_d", nome: "3D Vista9", descricao: null, arquivo: "drive://vista9/3d/", createdAt: T("2024-04-24T13:53:27-03:00"), updatedAt: T("2025-03-20T09:31:23-03:00") },
  { id: "mat-b13", empreendimentoId: "emp-13", categoriaId: "book",   nome: "Book - Residencial Carrara", descricao: null, arquivo: "drive://residencial-carrara/book.pdf", createdAt: T("2026-11-03T15:26:28-03:00"), updatedAt: T("2026-11-03T15:26:28-03:00") },
  { id: "mat-t13", empreendimentoId: "emp-13", categoriaId: "tres_d", nome: "3D Residencial Carrara", descricao: null, arquivo: "drive://residencial-carrara/3d/", createdAt: T("2023-04-14T10:42:45-03:00"), updatedAt: T("2024-04-02T13:48:32-03:00") },
  { id: "mat-b14", empreendimentoId: "emp-14", categoriaId: "book",   nome: "Book - V2", descricao: null, arquivo: "drive://residencial-marsala/book.pdf", createdAt: T("2024-11-26T11:38:26-03:00"), updatedAt: T("2024-11-26T11:38:26-03:00") },
  { id: "mat-t14", empreendimentoId: "emp-14", categoriaId: "tres_d", nome: "3D Residencial Marsala", descricao: null, arquivo: "drive://residencial-marsala/3d/", createdAt: T("2023-04-14T10:42:45-03:00"), updatedAt: T("2023-09-22T16:58:07-03:00") },
  { id: "mat-b15", empreendimentoId: "emp-15", categoriaId: "book",   nome: "Book de Vendas - Loteamento Vilaparecis v2.0 - compactado", descricao: null, arquivo: "drive://loteamento-vilaparecis/book.pdf", createdAt: T("2025-07-17T17:18:18-03:00"), updatedAt: T("2025-07-17T17:18:18-03:00") },
  { id: "mat-t15", empreendimentoId: "emp-15", categoriaId: "tres_d", nome: "3D Loteamento Vilaparecis", descricao: null, arquivo: "drive://loteamento-vilaparecis/3d/", createdAt: T("2025-06-30T22:49:29-03:00"), updatedAt: T("2025-06-30T22:49:42-03:00") },
  { id: "mat-t16", empreendimentoId: "emp-16", categoriaId: "tres_d", nome: "3D Residencial Piavon", descricao: null, arquivo: "drive://residencial-piavon/3d/", createdAt: T("2023-04-14T10:42:45-03:00"), updatedAt: T("2025-04-08T16:07:10-03:00") },
  { id: "mat-b17", empreendimentoId: "emp-17", categoriaId: "book",   nome: "Residencial Morada do Sol - Book de Vendas v2", descricao: null, arquivo: "drive://residencial-morada-do-sol/book.pdf", createdAt: T("2026-12-16T10:43:36-03:00"), updatedAt: T("2026-12-16T10:43:36-03:00") },
  { id: "mat-t17", empreendimentoId: "emp-17", categoriaId: "tres_d", nome: "3D Residencial Morada do Sol", descricao: null, arquivo: "drive://residencial-morada-do-sol/3d/", createdAt: T("2026-06-24T11:18:25-03:00"), updatedAt: T("2026-11-26T15:07:14-03:00") },
  { id: "mat-b18", empreendimentoId: "emp-18", categoriaId: "book",   nome: "Residencial Mazocato - Book de Vendas v2", descricao: null, arquivo: "drive://residencial-mazocato/book.pdf", createdAt: T("2026-12-01T13:11:44-03:00"), updatedAt: T("2026-12-01T13:11:44-03:00") },
  { id: "mat-t18", empreendimentoId: "emp-18", categoriaId: "tres_d", nome: "3D Residencial Mazocato", descricao: null, arquivo: "drive://residencial-mazocato/3d/", createdAt: T("2026-05-08T11:18:48-03:00"), updatedAt: T("2026-12-01T10:21:22-03:00") },
  { id: "mat-b19", empreendimentoId: "emp-19", categoriaId: "book",   nome: "Book de Vendas - Residencial Bari 2026 v1", descricao: null, arquivo: "drive://residencial-bari/book.pdf", createdAt: T("2026-11-26T10:34:53-03:00"), updatedAt: T("2026-11-26T10:34:53-03:00") },
  { id: "mat-t19", empreendimentoId: "emp-19", categoriaId: "tres_d", nome: "3D Residencial Bari", descricao: null, arquivo: "drive://residencial-bari/3d/", createdAt: T("2026-11-06T16:48:58-03:00"), updatedAt: T("2026-11-11T15:27:13-03:00") },
  { id: "mat-t20", empreendimentoId: "emp-20", categoriaId: "tres_d", nome: "3D SoHo Smart", descricao: null, arquivo: "drive://soho-smart/3d/", createdAt: T("2026-09-21T15:18:05-03:00"), updatedAt: T("2026-12-15T16:47:25-03:00") },
];

export function materiaisPorEmpreendimento(empreendimentoId) {
  return MATERIAIS.filter((m) => m.empreendimentoId === empreendimentoId);
}
