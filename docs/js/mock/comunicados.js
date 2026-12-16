/**
 * Comunicados de exemplo.
 *
 * - `categoria`: "Comercial" | "Obra" | "Eventos" | "Institucional"
 * - `importancia`: "normal" | "importante" | "critico"
 * - `enviarPara`: "todas" | array de imobiliariaIds
 * - `saiDoArEm`: null | ISO. Se passou, o item some para o corretor.
 *
 * Alguns comunicados estão expirados (para testar a regra) e outros são
 * direcionados só para 1 ou 2 imobiliárias.
 */

export const COMUNICADOS = [
  {
    id: "com-01",
    titulo: "Nova tabela de preços FAJ Invest",
    categoria: "Comercial",
    texto: "Atualizamos a tabela de preços da linha FAJ Invest. A nova tabela entra em vigor hoje e está disponível no portal para consulta. Leia com atenção: houve reajuste de 2,3% nos empreendimentos em obras e revisão dos valores de bônus de desempenho. Qualquer dúvida, fale com o seu gestor comercial.",
    anexo: "drive://comunicados/tabela-invest-nov.pdf",
    importancia: "importante",
    enviarPara: "todas",
    publishedAt: "2026-11-04T09:00:00-03:00",
    saiDoArEm: "2027-02-04T23:59:59-03:00",
    criadoPor: "mb-11",
  },
  {
    id: "com-02",
    titulo: "Treinamento obrigatório de LGPD",
    categoria: "Institucional",
    texto: "É obrigatória a leitura e a confirmação do novo procedimento de proteção de dados. Você precisa ler este comunicado e clicar em \"Li e entendi\" até o fim desta semana. A FAJ está sujeita a multa caso não consigamos comprovar a adesão de todos os parceiros.",
    anexo: null,
    importancia: "critico",
    enviarPara: "todas",
    publishedAt: "2026-11-01T10:00:00-03:00",
    saiDoArEm: "2026-12-01T23:59:59-03:00",
    criadoPor: "mb-10",
  },
  {
    id: "com-03",
    titulo: "Entrega do Residencial Residencial Padova",
    categoria: "Obra",
    texto: "O Residencial Residencial Padova entra na reta final da obra e a entrega está prevista para 15/12/2026. Os corretores que trabalham com este empreendimento devem contatar o cliente para iniciar o processo de vistoria e entrega de chaves.",
    anexo: "drive://comunicados/boulevard-entrega.pdf",
    importancia: "normal",
    enviarPara: "todas",
    publishedAt: "2026-10-28T14:00:00-03:00",
    saiDoArEm: "2026-12-20T23:59:59-03:00",
    criadoPor: "mb-11",
  },
  {
    id: "com-04",
    titulo: "Lançamento do SoHo Square — convite exclusivo",
    categoria: "Eventos",
    texto: "Marque sua agenda: o lançamento oficial do SoHo Square acontece em 22/11 no estande da obra. Convidamos a equipe comercial da Premier Imóveis para o pré-lançamento no dia 21/11. Confirmação até 18/11.",
    anexo: "drive://comunicados/mirante-convite.pdf",
    importancia: "importante",
    enviarPara: ["im-02"],
    publishedAt: "2026-11-02T10:00:00-03:00",
    saiDoArEm: "2026-11-23T23:59:59-03:00",
    criadoPor: "mb-11",
  },
  {
    id: "com-05",
    titulo: "Atualização das peças de marketing do Residencial Nápoles",
    categoria: "Comercial",
    texto: "Novas peças criativas disponíveis no portal. Usem apenas as versões mais recentes nos canais oficiais das imobiliárias.",
    anexo: null,
    importancia: "normal",
    enviarPara: "todas",
    publishedAt: "2026-10-10T11:00:00-03:00",
    saiDoArEm: null,
    criadoPor: "mb-12",
  },
  {
    id: "com-06",
    titulo: "Mudança no horário do atendimento comercial FAJ",
    categoria: "Institucional",
    texto: "A partir de 01/11 nosso atendimento comercial passa a funcionar das 8h às 19h de segunda a sexta e das 9h às 13h aos sábados.",
    anexo: null,
    importancia: "normal",
    enviarPara: "todas",
    publishedAt: "2026-10-20T09:00:00-03:00",
    saiDoArEm: null,
    criadoPor: "mb-10",
  },
  {
    id: "com-07",
    titulo: "Ajuste em comissionamento — Casa & Cia e Nova Era",
    categoria: "Comercial",
    texto: "Alinhamos novas regras de comissionamento para as imobiliárias de produtos específicos. O documento anexo detalha a nova tabela.",
    anexo: "drive://comunicados/comissao-especial.pdf",
    importancia: "importante",
    enviarPara: ["im-03", "im-04"],
    publishedAt: "2026-10-05T10:00:00-03:00",
    saiDoArEm: "2027-01-05T23:59:59-03:00",
    criadoPor: "mb-11",
  },
  {
    id: "com-08",
    titulo: "Comunicado expirado de teste",
    categoria: "Institucional",
    texto: "Este comunicado já expirou e NÃO deve aparecer para os corretores. Serve apenas para validar a regra de 'Sai do ar em'.",
    anexo: null,
    importancia: "normal",
    enviarPara: "todas",
    publishedAt: "2026-08-01T10:00:00-03:00",
    saiDoArEm: "2026-09-01T23:59:59-03:00",
    criadoPor: "mb-10",
  },
  {
    id: "com-09",
    titulo: "Prazos de encerramento de ano",
    categoria: "Institucional",
    texto: "As vendas devem ser registradas até 19/12 para entrarem no fechamento de ano. Após essa data, as propostas só serão computadas no próximo ciclo.",
    anexo: null,
    importancia: "normal",
    enviarPara: "todas",
    publishedAt: "2026-11-05T15:00:00-03:00",
    saiDoArEm: "2026-12-19T23:59:59-03:00",
    criadoPor: "mb-11",
  },
];

/** Leituras: { id, comunicadoId, corretorId, abertoEm, confirmadoEm }. */
export const LEITURAS_COMUNICADO = [
  { id: "lc-01", comunicadoId: "com-02", corretorId: "c-002", abertoEm: "2026-11-02T10:00:00-03:00", confirmadoEm: "2026-11-02T10:02:00-03:00" },
  { id: "lc-02", comunicadoId: "com-02", corretorId: "c-003", abertoEm: "2026-11-03T14:00:00-03:00", confirmadoEm: null },
  { id: "lc-03", comunicadoId: "com-01", corretorId: "c-001", abertoEm: "2026-11-04T10:00:00-03:00", confirmadoEm: null },
  { id: "lc-04", comunicadoId: "com-01", corretorId: "c-002", abertoEm: "2026-11-04T11:30:00-03:00", confirmadoEm: null },
  { id: "lc-05", comunicadoId: "com-03", corretorId: "c-006", abertoEm: "2026-10-29T09:00:00-03:00", confirmadoEm: null },
  { id: "lc-06", comunicadoId: "com-04", corretorId: "c-002", abertoEm: "2026-11-02T15:00:00-03:00", confirmadoEm: null },
];
