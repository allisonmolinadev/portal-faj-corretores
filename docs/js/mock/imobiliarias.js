/**
 * 4 imobiliárias com liberações distintas:
 *   - Vitrine Imóveis: só FAJ Invest (teste "1 linha só → filtros somem")
 *   - Premier Imóveis: todas as 3 linhas (sem restrição por produto)
 *   - Casa & Cia: FAJ Level + produtos específicos (nem todos os produtos da linha)
 *   - Nova Era: FAJ Realiza (só uma linha, sem produtos específicos)
 *
 * `produtosEspecificos` só restringe quando a linha correspondente está
 * listada em `linhas`. Vazio = todos os produtos da linha liberados.
 */

export const IMOBILIARIAS = [
  {
    id: "im-01",
    nome: "Vitrine Imóveis",
    gestorComercialId: "mb-11",
    linhas: ["invest"],
    produtosEspecificos: [],
    createdAt: "2026-02-10T10:00:00-03:00",
    status: "ativo",
  },
  {
    id: "im-02",
    nome: "Premier Imóveis",
    gestorComercialId: "mb-11",
    linhas: ["invest", "realiza"],
    produtosEspecificos: [],
    createdAt: "2025-11-20T10:00:00-03:00",
    status: "ativo",
  },
  {
    id: "im-03",
    nome: "Casa & Cia Negócios",
    gestorComercialId: "mb-11",
    linhas: ["invest"],
    produtosEspecificos: ["emp-03", "emp-05"],
    createdAt: "2026-05-02T10:00:00-03:00",
    status: "ativo",
  },
  {
    id: "im-04",
    nome: "Nova Era Imóveis",
    gestorComercialId: "mb-11",
    linhas: ["realiza"],
    produtosEspecificos: [],
    createdAt: "2026-06-15T10:00:00-03:00",
    status: "ativo",
  },
];

export function imobiliariaPorId(id) {
  return IMOBILIARIAS.find((i) => i.id === id) || null;
}
