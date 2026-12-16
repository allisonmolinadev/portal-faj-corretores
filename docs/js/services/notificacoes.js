/** Notificações do corretor logado. */

import { USE_MOCK } from "../config/constants.js";
import { api } from "./api.js";
import { delay, clone, applyScenario, devEmptyList } from "./_mock.js";
import { getState } from "../state/store.js";
import { corretorIdDaSessao } from "./_scope.js";
import { NOTIFICACOES, notificacoesPorCorretor } from "../mock/notificacoes.js";

/** Lista as notificações do corretor atual. Vazio para imobiliária/equipe FAJ. */
export async function listar() {
  if (!USE_MOCK) return api.get("/notificacoes");
  applyScenario();
  await delay();
  if (devEmptyList()) return [];

  const corretorId = corretorIdDaSessao(getState().session);
  if (!corretorId) return [];
  return clone(notificacoesPorCorretor(corretorId));
}

/** Quantas não lidas para o corretor. Usado para o contador do sino. */
export async function contarNaoLidas() {
  if (!USE_MOCK) return api.get("/notificacoes/nao-lidas/contagem");
  applyScenario();
  await delay();
  const corretorId = corretorIdDaSessao(getState().session);
  if (!corretorId) return 0;
  return NOTIFICACOES.filter((n) => n.corretorId === corretorId && !n.lidaEm).length;
}

export async function marcarComoLida(id) {
  if (!USE_MOCK) return api.post(`/notificacoes/${id}/ler`);
  applyScenario();
  await delay();
  const n = NOTIFICACOES.find((x) => x.id === id);
  if (n && !n.lidaEm) n.lidaEm = new Date().toISOString();
  return { lidaEm: n?.lidaEm || null };
}

export async function marcarTodasComoLidas() {
  if (!USE_MOCK) return api.post("/notificacoes/marcar-todas-lidas");
  applyScenario();
  await delay();
  const corretorId = corretorIdDaSessao(getState().session);
  if (!corretorId) return { afetadas: 0 };
  const now = new Date().toISOString();
  let n = 0;
  for (const noti of NOTIFICACOES) {
    if (noti.corretorId === corretorId && !noti.lidaEm) {
      noti.lidaEm = now;
      n++;
    }
  }
  return { afetadas: n };
}
