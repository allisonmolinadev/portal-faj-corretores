/** Comunicados — listagem, filtros e confirmação de leitura. */

import { USE_MOCK, ERROR_CODES } from "../config/constants.js";
import { api } from "./api.js";
import { delay, clone, applyScenario, devEmptyList } from "./_mock.js";
import { getState } from "../state/store.js";
import { comunicadoVisivel, corretorIdDaSessao } from "./_scope.js";
import { COMUNICADOS, LEITURAS_COMUNICADO } from "../mock/comunicados.js";

/**
 * Estado in-memory: leituras feitas durante a sessão. Em produção, as leituras
 * são persistidas no backend. Aqui replicamos para que a UI se atualize.
 */
const leiturasRuntime = [...LEITURAS_COMUNICADO];

function leituraDoCorretor(comunicadoId, corretorId) {
  return leiturasRuntime.find((l) => l.comunicadoId === comunicadoId && l.corretorId === corretorId) || null;
}

function enriquecer(comunicado, corretorId) {
  const lida = corretorId ? leituraDoCorretor(comunicado.id, corretorId) : null;
  return {
    ...comunicado,
    lido: !!lida,
    abertoEm: lida?.abertoEm || null,
    confirmadoEm: lida?.confirmadoEm || null,
  };
}

export async function listar({ categoria = "todos", soNaoLidos = false } = {}) {
  if (!USE_MOCK) return api.get("/comunicados", { categoria, soNaoLidos });
  applyScenario();
  await delay();
  if (devEmptyList()) return [];

  const session = getState().session;
  const corretorId = corretorIdDaSessao(session);
  const agora = new Date();

  let data = COMUNICADOS
    .filter((c) => comunicadoVisivel(session, c, { agora }))
    .map((c) => enriquecer(c, corretorId))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  if (categoria && categoria !== "todos" && categoria !== "Todos") {
    data = data.filter((c) => c.categoria === categoria);
  }
  if (soNaoLidos) data = data.filter((c) => !c.confirmadoEm && !c.abertoEm);

  return clone(data);
}

export async function obter(id) {
  if (!USE_MOCK) return api.get(`/comunicados/${id}`);
  applyScenario();
  await delay();

  const session = getState().session;
  const c = COMUNICADOS.find((x) => x.id === id);
  if (!c || !comunicadoVisivel(session, c)) throw { code: ERROR_CODES.NAO_ENCONTRADO };

  const corretorId = corretorIdDaSessao(session);
  if (corretorId && !leituraDoCorretor(id, corretorId)) {
    leiturasRuntime.push({
      id: "lc-run-" + Math.random().toString(36).slice(2),
      comunicadoId: id,
      corretorId,
      abertoEm: new Date().toISOString(),
      confirmadoEm: null,
    });
  }
  return enriquecer(clone(c), corretorId);
}

/** "Li e entendi". */
export async function confirmarLeitura(id) {
  if (!USE_MOCK) return api.post(`/comunicados/${id}/confirmar-leitura`);
  applyScenario();
  await delay();

  const session = getState().session;
  const corretorId = corretorIdDaSessao(session);
  if (!corretorId) throw { code: ERROR_CODES.VALIDACAO, message: "Só corretores confirmam leitura." };

  let leitura = leituraDoCorretor(id, corretorId);
  if (!leitura) {
    leitura = {
      id: "lc-run-" + Math.random().toString(36).slice(2),
      comunicadoId: id,
      corretorId,
      abertoEm: new Date().toISOString(),
      confirmadoEm: null,
    };
    leiturasRuntime.push(leitura);
  }
  leitura.confirmadoEm = new Date().toISOString();
  return { confirmadoEm: leitura.confirmadoEm };
}

/** Importantes do Início (bloco 3): "importante" ou "critico". */
export async function importantes({ limite = 3 } = {}) {
  if (!USE_MOCK) return api.get("/comunicados/importantes", { limite });
  applyScenario();
  await delay();
  const session = getState().session;
  const corretorId = corretorIdDaSessao(session);
  const agora = new Date();

  const lista = COMUNICADOS
    .filter((c) => comunicadoVisivel(session, c, { agora }))
    .filter((c) => c.importancia !== "normal")
    .map((c) => enriquecer(c, corretorId))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, limite);
  return clone(lista);
}
