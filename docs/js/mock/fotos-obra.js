/**
 * Fotos de obra por empreendimento e mês de referência.
 * Cada item representa a pasta de um mês (o backend servirá como .zip).
 */

export const FOTOS_OBRA = [
  // SoHo Business — 6 meses de histórico
  { id: "foto-01", empreendimentoId: "emp-01", mesReferencia: "2026-10", nomePasta: "Outubro 2026",   arquivo: "drive://aurora/fotos/2026-10/", createdAt: "2026-10-30T10:00:00-03:00", updatedAt: "2026-10-30T10:00:00-03:00" },
  { id: "foto-02", empreendimentoId: "emp-01", mesReferencia: "2026-09", nomePasta: "Setembro 2026",  arquivo: "drive://aurora/fotos/2026-09/", createdAt: "2026-09-29T10:00:00-03:00", updatedAt: "2026-09-29T10:00:00-03:00" },
  { id: "foto-03", empreendimentoId: "emp-01", mesReferencia: "2026-08", nomePasta: "Agosto 2026",    arquivo: "drive://aurora/fotos/2026-08/", createdAt: "2026-08-30T10:00:00-03:00", updatedAt: "2026-08-30T10:00:00-03:00" },
  { id: "foto-04", empreendimentoId: "emp-01", mesReferencia: "2026-07", nomePasta: "Julho 2026",     arquivo: "drive://aurora/fotos/2026-07/", createdAt: "2026-07-29T10:00:00-03:00", updatedAt: "2026-07-29T10:00:00-03:00" },
  { id: "foto-05", empreendimentoId: "emp-01", mesReferencia: "2026-06", nomePasta: "Junho 2026",     arquivo: "drive://aurora/fotos/2026-06/", createdAt: "2026-06-30T10:00:00-03:00", updatedAt: "2026-06-30T10:00:00-03:00" },
  { id: "foto-06", empreendimentoId: "emp-01", mesReferencia: "2026-05", nomePasta: "Maio 2026",      arquivo: "drive://aurora/fotos/2026-05/", createdAt: "2026-05-30T10:00:00-03:00", updatedAt: "2026-05-30T10:00:00-03:00" },

  // Residencial Treviso
  { id: "foto-10", empreendimentoId: "emp-04", mesReferencia: "2026-10", nomePasta: "Outubro 2026",   arquivo: "drive://terra/fotos/2026-10/", createdAt: "2026-10-29T10:00:00-03:00", updatedAt: "2026-10-29T10:00:00-03:00" },
  { id: "foto-11", empreendimentoId: "emp-04", mesReferencia: "2026-09", nomePasta: "Setembro 2026",  arquivo: "drive://terra/fotos/2026-09/", createdAt: "2026-09-30T10:00:00-03:00", updatedAt: "2026-09-30T10:00:00-03:00" },
  { id: "foto-12", empreendimentoId: "emp-04", mesReferencia: "2026-08", nomePasta: "Agosto 2026",    arquivo: "drive://terra/fotos/2026-08/", createdAt: "2026-08-30T10:00:00-03:00", updatedAt: "2026-08-30T10:00:00-03:00" },

  // Residencial Padova — entrega iminente, várias fotos recentes
  { id: "foto-20", empreendimentoId: "emp-05", mesReferencia: "2026-10", nomePasta: "Outubro 2026",   arquivo: "drive://boulevard/fotos/2026-10/", createdAt: "2026-10-31T10:00:00-03:00", updatedAt: "2026-10-31T10:00:00-03:00" },
  { id: "foto-21", empreendimentoId: "emp-05", mesReferencia: "2026-09", nomePasta: "Setembro 2026",  arquivo: "drive://boulevard/fotos/2026-09/", createdAt: "2026-09-30T10:00:00-03:00", updatedAt: "2026-09-30T10:00:00-03:00" },
  { id: "foto-22", empreendimentoId: "emp-05", mesReferencia: "2026-08", nomePasta: "Agosto 2026",    arquivo: "drive://boulevard/fotos/2026-08/", createdAt: "2026-08-30T10:00:00-03:00", updatedAt: "2026-08-30T10:00:00-03:00" },

  // SoHo Square — início de obra
  { id: "foto-30", empreendimentoId: "emp-02", mesReferencia: "2026-10", nomePasta: "Outubro 2026",   arquivo: "drive://mirante/fotos/2026-10/", createdAt: "2026-10-28T10:00:00-03:00", updatedAt: "2026-10-28T10:00:00-03:00" },

  // Residencial Nápoles
  { id: "foto-40", empreendimentoId: "emp-06", mesReferencia: "2026-10", nomePasta: "Outubro 2026",   arquivo: "drive://florcerrado/fotos/2026-10/", createdAt: "2026-10-29T10:00:00-03:00", updatedAt: "2026-10-29T10:00:00-03:00" },
  { id: "foto-41", empreendimentoId: "emp-06", mesReferencia: "2026-09", nomePasta: "Setembro 2026",  arquivo: "drive://florcerrado/fotos/2026-09/", createdAt: "2026-09-30T10:00:00-03:00", updatedAt: "2026-09-30T10:00:00-03:00" },

  // Residencial Cremona
  { id: "foto-50", empreendimentoId: "emp-09", mesReferencia: "2026-08", nomePasta: "Agosto 2026",    arquivo: "drive://serraazul/fotos/2026-08/", createdAt: "2026-08-22T10:00:00-03:00", updatedAt: "2026-08-22T10:00:00-03:00" },
];

export function fotosPorEmpreendimento(empreendimentoId) {
  return FOTOS_OBRA
    .filter((f) => f.empreendimentoId === empreendimentoId)
    .sort((a, b) => b.mesReferencia.localeCompare(a.mesReferencia));
}
