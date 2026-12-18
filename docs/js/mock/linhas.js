/** As linhas comerciais da FAJ. */

export const LINHAS = [
  { id: "invest",  nome: "FAJ Invest",  cor: "#10b981", ordem: 1 },
  { id: "level",   nome: "FAJ Level",   cor: "#f59e0b", ordem: 2 },
  { id: "realiza", nome: "FAJ Realiza", cor: "#ef4444", ordem: 3 },
];

export function linhaPorId(id) {
  return LINHAS.find((l) => l.id === id) || null;
}

export function nomeLinha(id) {
  return linhaPorId(id)?.nome || "";
}
