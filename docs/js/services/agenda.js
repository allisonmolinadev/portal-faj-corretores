/** Agenda — compromissos filtrados por sessão. */

import { USE_MOCK, ERROR_CODES } from "../config/constants.js";
import { api } from "./api.js";
import { delay, clone, applyScenario, devEmptyList } from "./_mock.js";
import { getState } from "../state/store.js";
import { compromissoVisivel, imobiliariaDaSessao } from "./_scope.js";
import { COMPROMISSOS } from "../mock/compromissos.js";
import { today } from "../utils/format.js";

/** Lista com filtros por tipo e período (futuros, passados, todos). */
export async function listar({ tipo = "todos", periodo = "futuros" } = {}) {
  if (!USE_MOCK) return api.get("/agenda", { tipo, periodo });
  applyScenario();
  await delay();
  if (devEmptyList()) return [];

  const session = getState().session;
  const hoje = today();
  const hojeStr = hoje.toISOString().slice(0, 10);

  let data = COMPROMISSOS.filter((c) => compromissoVisivel(session, c));

  if (periodo === "futuros") data = data.filter((c) => c.data >= hojeStr);
  else if (periodo === "passados") data = data.filter((c) => c.data < hojeStr);

  if (tipo && tipo !== "todos") {
    const map = { Treinamentos: "treinamento", Plantões: "plantao", Lançamentos: "lancamento", Eventos: "evento", Prazos: "prazo" };
    const t = map[tipo] || tipo;
    data = data.filter((c) => c.tipo === t);
  }

  data.sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
  return clone(data).map((c) => withConviteFlag(c, session));
}

export async function obter(id) {
  if (!USE_MOCK) return api.get(`/agenda/${id}`);
  applyScenario();
  await delay();
  const session = getState().session;
  const c = COMPROMISSOS.find((x) => x.id === id);
  if (!c || !compromissoVisivel(session, c)) throw { code: ERROR_CODES.NAO_ENCONTRADO };
  return withConviteFlag(clone(c), session);
}

export async function proximos({ limite = 3 } = {}) {
  if (!USE_MOCK) return api.get("/agenda/proximos", { limite });
  applyScenario();
  await delay();
  const session = getState().session;
  const hojeStr = today().toISOString().slice(0, 10);
  const lista = COMPROMISSOS
    .filter((c) => compromissoVisivel(session, c) && c.data >= hojeStr)
    .sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora))
    .slice(0, limite);
  return clone(lista).map((c) => withConviteFlag(c, session));
}

function withConviteFlag(c, session) {
  const im = imobiliariaDaSessao(session);
  const isConvite = c.tipo === "treinamento" && im && (c.imobiliariasConvidadas || []).includes(im.id);
  return { ...c, convite: !!isConvite };
}
