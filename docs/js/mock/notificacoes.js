/**
 * Notificações por usuário (corretor).
 *
 * `tipo`: identifica o modelo de copy em `copy.js → NOTIFICACOES.modelos`.
 * `payload`: campos usados pelo modelo.
 * `link`: rota do portal para onde o clique leva.
 *
 * As notificações do mock cobrem todos os modelos do PDF.
 */

export const NOTIFICACOES = [
  // Rafael Mendes (c-002) — Premier Imóveis — bastante atividade
  {
    id: "n-001", corretorId: "c-002", tipo: "comunicado_critico",
    payload: { titulo: "Treinamento obrigatório de LGPD" },
    link: "/comunicados/com-02",
    createdAt: "2026-11-01T10:00:00-03:00", lidaEm: null,
  },
  {
    id: "n-002", corretorId: "c-002", tipo: "novo_comunicado",
    payload: { titulo: "Nova tabela de preços FAJ Invest" },
    link: "/comunicados/com-01",
    createdAt: "2026-11-04T09:00:00-03:00", lidaEm: null,
  },
  {
    id: "n-003", corretorId: "c-002", tipo: "material_atualizado",
    payload: { categoria: "Book", empreendimento: "SoHo Business" },
    link: "/produtos/emp-01",
    createdAt: "2026-11-04T10:00:00-03:00", lidaEm: null,
  },
  {
    id: "n-004", corretorId: "c-002", tipo: "fotos_obra",
    payload: { mes: "Outubro 2026", empreendimento: "Residencial Padova" },
    link: "/produtos/emp-05",
    createdAt: "2026-10-31T10:00:00-03:00", lidaEm: "2026-11-01T09:00:00-03:00",
  },
  {
    id: "n-005", corretorId: "c-002", tipo: "convite_treinamento",
    payload: { titulo: "Treinamento: argumentos de venda do SoHo Square", data: "10/11" },
    link: "/agenda/cp-01",
    createdAt: "2026-10-28T10:00:00-03:00", lidaEm: "2026-10-28T11:00:00-03:00",
  },
  {
    id: "n-006", corretorId: "c-002", tipo: "novo_compromisso",
    payload: { titulo: "Feirão FAJ de fim de ano", data: "06/12" },
    link: "/agenda/cp-04",
    createdAt: "2026-10-20T10:00:00-03:00", lidaEm: "2026-10-20T12:00:00-03:00",
  },
  {
    id: "n-007", corretorId: "c-002", tipo: "lembrete_vespera",
    payload: { titulo: "Plantão de vendas SoHo Business — sábado", hora: "09:00" },
    link: "/agenda/cp-02",
    createdAt: "2026-11-07T18:00:00-03:00", lidaEm: null,
  },

  // Camila Santos (c-001) — Vitrine Imóveis (1 linha)
  {
    id: "n-010", corretorId: "c-001", tipo: "novo_comunicado",
    payload: { titulo: "Nova tabela de preços FAJ Invest" },
    link: "/comunicados/com-01",
    createdAt: "2026-11-04T09:00:00-03:00", lidaEm: null,
  },
  {
    id: "n-011", corretorId: "c-001", tipo: "material_atualizado",
    payload: { categoria: "Book", empreendimento: "SoHo Business" },
    link: "/produtos/emp-01",
    createdAt: "2026-11-04T10:00:00-03:00", lidaEm: null,
  },
  {
    id: "n-012", corretorId: "c-001", tipo: "fotos_obra",
    payload: { mes: "Outubro 2026", empreendimento: "SoHo Business" },
    link: "/produtos/emp-01",
    createdAt: "2026-10-30T10:00:00-03:00", lidaEm: "2026-10-31T09:00:00-03:00",
  },

  // Marcos Vinícius (c-006) — Casa & Cia
  {
    id: "n-020", corretorId: "c-006", tipo: "convite_treinamento",
    payload: { titulo: "Plantão exclusivo Casa & Cia — Residencial Padova", data: "15/11" },
    link: "/agenda/cp-07",
    createdAt: "2026-11-01T09:00:00-03:00", lidaEm: null,
  },
  {
    id: "n-021", corretorId: "c-006", tipo: "novo_comunicado",
    payload: { titulo: "Ajuste em comissionamento — Casa & Cia e Nova Era" },
    link: "/comunicados/com-07",
    createdAt: "2026-10-05T10:00:00-03:00", lidaEm: "2026-10-05T11:00:00-03:00",
  },
  {
    id: "n-022", corretorId: "c-006", tipo: "lembrete_dia",
    payload: { titulo: "Plantão exclusivo Casa & Cia — Residencial Padova", hora: "14:00" },
    link: "/agenda/cp-07",
    createdAt: "2026-11-15T08:00:00-03:00", lidaEm: null,
  },

  // André Pinheiro (c-008) — Nova Era
  {
    id: "n-030", corretorId: "c-008", tipo: "convite_treinamento",
    payload: { titulo: "Treinamento: linha FAJ Realiza — crédito MCMV", data: "14/11" },
    link: "/agenda/cp-06",
    createdAt: "2026-10-30T11:00:00-03:00", lidaEm: null,
  },
  {
    id: "n-031", corretorId: "c-008", tipo: "material_atualizado",
    payload: { categoria: "Book", empreendimento: "Residencial Nápoles" },
    link: "/produtos/emp-06",
    createdAt: "2026-11-04T10:00:00-03:00", lidaEm: null,
  },
];

export function notificacoesPorCorretor(corretorId) {
  return NOTIFICACOES
    .filter((n) => n.corretorId === corretorId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
