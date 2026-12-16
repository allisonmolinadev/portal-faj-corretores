/**
 * Eventos de acesso e de download, para alimentar a tela "Uso do portal".
 *
 * `EVENTOS_ACESSO`: login/abertura do portal pelo corretor.
 * `EVENTOS_DOWNLOAD`: download de material pelo corretor (inclui `materialVersao`
 *    = updatedAt do material no momento do download, para detectar quem já
 *    baixou a versão mais recente).
 */

export const EVENTOS_ACESSO = [
  // Rafael Mendes — ativo diariamente
  { id: "a-001", corretorId: "c-002", at: "2026-11-06T11:00:00-03:00" },
  { id: "a-002", corretorId: "c-002", at: "2026-11-05T10:00:00-03:00" },
  { id: "a-003", corretorId: "c-002", at: "2026-11-04T09:00:00-03:00" },
  { id: "a-004", corretorId: "c-002", at: "2026-11-03T15:00:00-03:00" },
  { id: "a-005", corretorId: "c-002", at: "2026-11-02T10:00:00-03:00" },
  { id: "a-006", corretorId: "c-002", at: "2026-10-30T11:00:00-03:00" },
  { id: "a-007", corretorId: "c-002", at: "2026-10-28T09:00:00-03:00" },
  // Beatriz Correia
  { id: "a-010", corretorId: "c-003", at: "2026-11-01T14:00:00-03:00" },
  { id: "a-011", corretorId: "c-003", at: "2026-10-28T10:00:00-03:00" },
  { id: "a-012", corretorId: "c-003", at: "2026-10-20T15:00:00-03:00" },
  // Pedro Rezende — menos frequente
  { id: "a-020", corretorId: "c-004", at: "2026-10-18T10:00:00-03:00" },
  { id: "a-021", corretorId: "c-004", at: "2026-09-25T10:00:00-03:00" },
  // Lívia Araújo — nunca acessou
  // (nenhum evento)
  // Camila Santos
  { id: "a-030", corretorId: "c-001", at: "2026-11-05T09:00:00-03:00" },
  { id: "a-031", corretorId: "c-001", at: "2026-11-02T14:00:00-03:00" },
  { id: "a-032", corretorId: "c-001", at: "2026-10-28T11:00:00-03:00" },
  // Marcos Vinícius
  { id: "a-040", corretorId: "c-006", at: "2026-11-04T16:00:00-03:00" },
  { id: "a-041", corretorId: "c-006", at: "2026-10-30T10:00:00-03:00" },
  // Fernanda Lopes
  { id: "a-050", corretorId: "c-007", at: "2026-10-30T11:00:00-03:00" },
  { id: "a-051", corretorId: "c-007", at: "2026-10-15T11:00:00-03:00" },
  // André Pinheiro — ativo
  { id: "a-060", corretorId: "c-008", at: "2026-11-06T08:30:00-03:00" },
  { id: "a-061", corretorId: "c-008", at: "2026-11-03T09:00:00-03:00" },
  { id: "a-062", corretorId: "c-008", at: "2026-10-30T09:00:00-03:00" },
  // Helena Soares — sem acesso há mais de 15 dias
  { id: "a-070", corretorId: "c-009", at: "2026-10-25T09:00:00-03:00" },
  // Thiago Vasques — nunca acessou
  // (nenhum evento)
];

export const EVENTOS_DOWNLOAD = [
  // Rafael baixou vários materiais recentes
  { id: "d-001", corretorId: "c-002", materialId: "mat-001", materialVersao: "2026-11-04T10:00:00-03:00", at: "2026-11-05T11:00:00-03:00" },
  { id: "d-002", corretorId: "c-002", materialId: "mat-003", materialVersao: "2026-11-01T10:00:00-03:00", at: "2026-11-02T10:00:00-03:00" },
  { id: "d-003", corretorId: "c-002", materialId: "mat-010", materialVersao: "2026-10-28T10:00:00-03:00", at: "2026-10-29T10:00:00-03:00" },
  { id: "d-004", corretorId: "c-002", materialId: "mat-040", materialVersao: "2026-10-20T10:00:00-03:00", at: "2026-10-22T10:00:00-03:00" },
  { id: "d-005", corretorId: "c-002", materialId: "mat-042", materialVersao: "2026-11-03T10:00:00-03:00", at: "2026-11-04T10:00:00-03:00" },
  // Beatriz baixou algumas — versão antiga do mat-001
  { id: "d-010", corretorId: "c-003", materialId: "mat-001", materialVersao: "2026-09-01T10:00:00-03:00", at: "2026-10-28T11:00:00-03:00" },
  { id: "d-011", corretorId: "c-003", materialId: "mat-020", materialVersao: "2026-11-05T10:00:00-03:00", at: "2026-11-06T09:00:00-03:00" },
  // Camila — Vitrine (só invest)
  { id: "d-020", corretorId: "c-001", materialId: "mat-001", materialVersao: "2026-11-04T10:00:00-03:00", at: "2026-11-05T09:30:00-03:00" },
  { id: "d-021", corretorId: "c-001", materialId: "mat-002", materialVersao: "2026-10-02T10:00:00-03:00", at: "2026-10-28T11:00:00-03:00" },
  { id: "d-022", corretorId: "c-001", materialId: "mat-003", materialVersao: "2026-11-01T10:00:00-03:00", at: "2026-11-02T14:00:00-03:00" },
  // Marcos Vinícius — Casa & Cia (level, produtos específicos)
  { id: "d-030", corretorId: "c-006", materialId: "mat-020", materialVersao: "2026-11-05T10:00:00-03:00", at: "2026-11-06T09:00:00-03:00" },
  { id: "d-031", corretorId: "c-006", materialId: "mat-040", materialVersao: "2026-10-20T10:00:00-03:00", at: "2026-10-30T10:00:00-03:00" },
  { id: "d-032", corretorId: "c-006", materialId: "mat-042", materialVersao: "2026-11-03T10:00:00-03:00", at: "2026-11-04T10:00:00-03:00" },
  // Fernanda
  { id: "d-040", corretorId: "c-007", materialId: "mat-020", materialVersao: "2026-11-05T10:00:00-03:00", at: "2026-10-30T11:00:00-03:00" },
  // André Pinheiro — Nova Era (realiza)
  { id: "d-050", corretorId: "c-008", materialId: "mat-050", materialVersao: "2026-11-04T10:00:00-03:00", at: "2026-11-05T09:00:00-03:00" },
  { id: "d-051", corretorId: "c-008", materialId: "mat-052", materialVersao: "2026-10-10T10:00:00-03:00", at: "2026-10-11T10:00:00-03:00" },
  // Helena
  { id: "d-060", corretorId: "c-009", materialId: "mat-050", materialVersao: "2026-03-01T10:00:00-03:00", at: "2026-10-01T10:00:00-03:00" },
];
