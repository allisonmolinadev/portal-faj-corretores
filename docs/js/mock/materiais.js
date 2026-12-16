/**
 * Materiais de exemplo.
 *
 * Datas calibradas com a data "hoje" fixada em 2026-11-06:
 *   - updatedAt < 7 dias atrás → selo "Atualizado"
 *   - createdAt < 7 dias atrás e primeira publicação → selo "Novo"
 *   - `arquivo = null` → "Este material ainda não está disponível."
 *
 * As categorias "book", "tres_d", "posts", "videos" aparecem em quase todos
 * os empreendimentos ativos. Alguns empreendimentos deixam uma categoria
 * sem arquivo (ver "sem arquivo" marcado).
 */

const T = (iso) => iso;

export const MATERIAIS = [
  // SoHo Business (invest)
  { id: "mat-001", empreendimentoId: "emp-01", categoriaId: "book",   nome: "Book SoHo Business",          descricao: null, arquivo: "drive://aurora/book.pdf",         createdAt: T("2026-07-01T10:00:00-03:00"), updatedAt: T("2026-11-04T10:00:00-03:00") },
  { id: "mat-002", empreendimentoId: "emp-01", categoriaId: "tres_d", nome: "3D SoHo Business — fachada",  descricao: null, arquivo: "drive://aurora/3d.zip",           createdAt: T("2026-07-10T10:00:00-03:00"), updatedAt: T("2026-10-02T10:00:00-03:00") },
  { id: "mat-003", empreendimentoId: "emp-01", categoriaId: "posts",  nome: "Posts SoHo Business — novembro",      descricao: null, arquivo: "drive://aurora/posts-nov.zip",    createdAt: T("2026-11-01T10:00:00-03:00"), updatedAt: T("2026-11-01T10:00:00-03:00") },
  { id: "mat-004", empreendimentoId: "emp-01", categoriaId: "videos", nome: "Vídeo tour SoHo Business",            descricao: null, arquivo: "drive://aurora/tour.mp4",         createdAt: T("2026-09-15T10:00:00-03:00"), updatedAt: T("2026-09-15T10:00:00-03:00") },

  // SoHo Square (invest)
  { id: "mat-010", empreendimentoId: "emp-02", categoriaId: "book",   nome: "Book SoHo Square",       descricao: null, arquivo: "drive://mirante/book.pdf",        createdAt: T("2026-06-20T10:00:00-03:00"), updatedAt: T("2026-10-28T10:00:00-03:00") },
  { id: "mat-011", empreendimentoId: "emp-02", categoriaId: "tres_d", nome: "3D SoHo Square — apartamento tipo",descricao: null, arquivo: "drive://mirante/3d.zip",          createdAt: T("2026-07-01T10:00:00-03:00"), updatedAt: T("2026-07-01T10:00:00-03:00") },
  { id: "mat-012", empreendimentoId: "emp-02", categoriaId: "posts",  nome: "Posts SoHo Square — lançamento",   descricao: null, arquivo: "drive://mirante/posts.zip",       createdAt: T("2026-10-05T10:00:00-03:00"), updatedAt: T("2026-10-05T10:00:00-03:00") },
  { id: "mat-013", empreendimentoId: "emp-02", categoriaId: "videos", nome: "Teaser SoHo Square",               descricao: null, arquivo: null,                              createdAt: T("2026-06-20T10:00:00-03:00"), updatedAt: T("2026-06-20T10:00:00-03:00") },

  // Residencial Vernazza (level) — entregue, com book e posts
  { id: "mat-020", empreendimentoId: "emp-03", categoriaId: "book",   nome: "Book Residencial Vernazza",           descricao: null, arquivo: "drive://serrana/book.pdf",        createdAt: T("2025-01-10T10:00:00-03:00"), updatedAt: T("2026-11-05T10:00:00-03:00") },
  { id: "mat-021", empreendimentoId: "emp-03", categoriaId: "posts",  nome: "Posts Residencial Vernazza",          descricao: null, arquivo: "drive://serrana/posts.zip",       createdAt: T("2026-08-15T10:00:00-03:00"), updatedAt: T("2026-08-15T10:00:00-03:00") },
  { id: "mat-022", empreendimentoId: "emp-03", categoriaId: "videos", nome: "Depoimentos de moradores",     descricao: null, arquivo: "drive://serrana/depoimentos.mp4", createdAt: T("2026-09-20T10:00:00-03:00"), updatedAt: T("2026-09-20T10:00:00-03:00") },

  // Residencial Treviso (level)
  { id: "mat-030", empreendimentoId: "emp-04", categoriaId: "book",   nome: "Book Residencial Treviso",              descricao: null, arquivo: "drive://terra/book.pdf",          createdAt: T("2026-05-01T10:00:00-03:00"), updatedAt: T("2026-09-10T10:00:00-03:00") },
  { id: "mat-031", empreendimentoId: "emp-04", categoriaId: "tres_d", nome: "3D casa tipo Residencial Treviso",      descricao: null, arquivo: "drive://terra/3d.zip",            createdAt: T("2026-05-15T10:00:00-03:00"), updatedAt: T("2026-05-15T10:00:00-03:00") },
  { id: "mat-032", empreendimentoId: "emp-04", categoriaId: "posts",  nome: "Posts Residencial Treviso — outubro",    descricao: null, arquivo: "drive://terra/posts-out.zip",     createdAt: T("2026-10-01T10:00:00-03:00"), updatedAt: T("2026-10-01T10:00:00-03:00") },

  // Residencial Padova (level)
  { id: "mat-040", empreendimentoId: "emp-05", categoriaId: "book",   nome: "Book Residencial Padova",               descricao: null, arquivo: "drive://boulevard/book.pdf",      createdAt: T("2026-04-10T10:00:00-03:00"), updatedAt: T("2026-10-20T10:00:00-03:00") },
  { id: "mat-041", empreendimentoId: "emp-05", categoriaId: "tres_d", nome: "3D Residencial Padova",                 descricao: null, arquivo: "drive://boulevard/3d.zip",        createdAt: T("2026-04-15T10:00:00-03:00"), updatedAt: T("2026-04-15T10:00:00-03:00") },
  { id: "mat-042", empreendimentoId: "emp-05", categoriaId: "posts",  nome: "Posts Residencial Padova — pré-entrega",descricao: null, arquivo: "drive://boulevard/posts-pre.zip", createdAt: T("2026-11-03T10:00:00-03:00"), updatedAt: T("2026-11-03T10:00:00-03:00") },
  { id: "mat-043", empreendimentoId: "emp-05", categoriaId: "videos", nome: "Vídeo acabamento Residencial Padova",    descricao: null, arquivo: "drive://boulevard/acab.mp4",      createdAt: T("2026-10-15T10:00:00-03:00"), updatedAt: T("2026-10-15T10:00:00-03:00") },

  // Residencial Nápoles (realiza)
  { id: "mat-050", empreendimentoId: "emp-06", categoriaId: "book",   nome: "Book Residencial Nápoles",         descricao: null, arquivo: "drive://florcerrado/book.pdf",    createdAt: T("2026-03-01T10:00:00-03:00"), updatedAt: T("2026-11-04T10:00:00-03:00") },
  { id: "mat-051", empreendimentoId: "emp-06", categoriaId: "tres_d", nome: "3D Residencial Nápoles",           descricao: null, arquivo: "drive://florcerrado/3d.zip",      createdAt: T("2026-03-10T10:00:00-03:00"), updatedAt: T("2026-03-10T10:00:00-03:00") },
  { id: "mat-052", empreendimentoId: "emp-06", categoriaId: "posts",  nome: "Posts Residencial Nápoles",        descricao: null, arquivo: "drive://florcerrado/posts.zip",   createdAt: T("2026-10-10T10:00:00-03:00"), updatedAt: T("2026-10-10T10:00:00-03:00") },
  { id: "mat-053", empreendimentoId: "emp-06", categoriaId: "videos", nome: "Vídeo entrega Residencial Nápoles",descricao: null, arquivo: null,                              createdAt: T("2026-03-01T10:00:00-03:00"), updatedAt: T("2026-03-01T10:00:00-03:00") },

  // Residencial Pádua (realiza) — entregue
  { id: "mat-060", empreendimentoId: "emp-07", categoriaId: "book",   nome: "Book Residencial Pádua",               descricao: null, arquivo: "drive://vilanova/book.pdf",       createdAt: T("2025-08-01T10:00:00-03:00"), updatedAt: T("2026-07-15T10:00:00-03:00") },
  { id: "mat-061", empreendimentoId: "emp-07", categoriaId: "posts",  nome: "Posts Residencial Pádua",              descricao: null, arquivo: "drive://vilanova/posts.zip",      createdAt: T("2026-07-15T10:00:00-03:00"), updatedAt: T("2026-07-15T10:00:00-03:00") },

  // SoHo Boa Vista (invest) — em projeto, só book inicial
  { id: "mat-070", empreendimentoId: "emp-08", categoriaId: "book",   nome: "Book preliminar SoHo Boa Vista",    descricao: null, arquivo: "drive://jequitiba/book-prev.pdf", createdAt: T("2026-11-01T10:00:00-03:00"), updatedAt: T("2026-11-01T10:00:00-03:00") },
  { id: "mat-071", empreendimentoId: "emp-08", categoriaId: "tres_d", nome: "3D SoHo Boa Vista",                 descricao: null, arquivo: null,                              createdAt: T("2026-11-01T10:00:00-03:00"), updatedAt: T("2026-11-01T10:00:00-03:00") },

  // Residencial Cremona (level)
  { id: "mat-080", empreendimentoId: "emp-09", categoriaId: "book",   nome: "Book Residencial Cremona",              descricao: null, arquivo: "drive://serraazul/book.pdf",      createdAt: T("2026-06-01T10:00:00-03:00"), updatedAt: T("2026-08-22T10:00:00-03:00") },
  { id: "mat-081", empreendimentoId: "emp-09", categoriaId: "tres_d", nome: "3D Residencial Cremona",                descricao: null, arquivo: "drive://serraazul/3d.zip",        createdAt: T("2026-06-10T10:00:00-03:00"), updatedAt: T("2026-06-10T10:00:00-03:00") },
  { id: "mat-082", empreendimentoId: "emp-09", categoriaId: "posts",  nome: "Posts Residencial Cremona — setembro",  descricao: null, arquivo: "drive://serraazul/posts-set.zip", createdAt: T("2026-09-05T10:00:00-03:00"), updatedAt: T("2026-09-05T10:00:00-03:00") },

  // Residencial Vetorasso (inativo) — materiais históricos
  { id: "mat-090", empreendimentoId: "emp-10", categoriaId: "book",   nome: "Book Residencial Vetorasso",        descricao: null, arquivo: "drive://horizonte/book.pdf",      createdAt: T("2024-01-01T10:00:00-03:00"), updatedAt: T("2025-05-10T10:00:00-03:00") },
];

export function materiaisPorEmpreendimento(empreendimentoId) {
  return MATERIAIS.filter((m) => m.empreendimentoId === empreendimentoId);
}
