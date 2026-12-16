/** Corretores vinculados às imobiliárias. */

export const CORRETORES = [
  { id: "c-001", nome: "Camila Santos",   email: "camila@vitrineimoveis.com.br",    imobiliariaId: "im-01", status: "ativo", createdAt: "2026-02-15T10:00:00-03:00", lastLoginAt: "2026-11-05T09:00:00-03:00" },
  { id: "c-002", nome: "Rafael Mendes",   email: "rafael@premierimoveis.com.br",    imobiliariaId: "im-02", status: "ativo", createdAt: "2025-12-01T10:00:00-03:00", lastLoginAt: "2026-11-06T11:00:00-03:00" },
  { id: "c-003", nome: "Beatriz Correia", email: "beatriz@premierimoveis.com.br",   imobiliariaId: "im-02", status: "ativo", createdAt: "2026-01-10T10:00:00-03:00", lastLoginAt: "2026-11-01T14:00:00-03:00" },
  { id: "c-004", nome: "Pedro Rezende",   email: "pedro@premierimoveis.com.br",     imobiliariaId: "im-02", status: "ativo", createdAt: "2026-05-20T10:00:00-03:00", lastLoginAt: "2026-10-18T10:00:00-03:00" },
  { id: "c-005", nome: "Lívia Araújo",    email: "livia@premierimoveis.com.br",     imobiliariaId: "im-02", status: "ativo", createdAt: "2026-08-01T10:00:00-03:00", lastLoginAt: null },
  { id: "c-006", nome: "Marcos Vinícius", email: "marcos@casaeciag.com.br",         imobiliariaId: "im-03", status: "ativo", createdAt: "2026-06-05T10:00:00-03:00", lastLoginAt: "2026-11-04T16:00:00-03:00" },
  { id: "c-007", nome: "Fernanda Lopes",  email: "fernanda@casaeciag.com.br",       imobiliariaId: "im-03", status: "ativo", createdAt: "2026-06-10T10:00:00-03:00", lastLoginAt: "2026-10-30T11:00:00-03:00" },
  { id: "c-008", nome: "André Pinheiro",  email: "andre@novaeraimoveis.com.br",     imobiliariaId: "im-04", status: "ativo", createdAt: "2026-07-01T10:00:00-03:00", lastLoginAt: "2026-11-06T08:30:00-03:00" },
  { id: "c-009", nome: "Helena Soares",   email: "helena@novaeraimoveis.com.br",    imobiliariaId: "im-04", status: "ativo", createdAt: "2026-09-10T10:00:00-03:00", lastLoginAt: "2026-10-25T09:00:00-03:00" },
  { id: "c-010", nome: "Thiago Vasques",  email: "thiago@novaeraimoveis.com.br",    imobiliariaId: "im-04", status: "ativo", createdAt: "2026-10-01T10:00:00-03:00", lastLoginAt: null },
  { id: "c-011", nome: "Jorge Figueira",  email: "jorge@vitrineimoveis.com.br",     imobiliariaId: "im-01", status: "desativado", createdAt: "2026-02-15T10:00:00-03:00", lastLoginAt: "2026-04-20T10:00:00-03:00" },
];

export function corretoresPorImobiliaria(imobiliariaId) {
  return CORRETORES.filter((c) => c.imobiliariaId === imobiliariaId);
}

export function corretorPorId(id) {
  return CORRETORES.find((c) => c.id === id) || null;
}
