/** Serviço de empreendimentos. Aplica regras de visibilidade. */

import { USE_MOCK, ERROR_CODES, SITUACOES_EMPREENDIMENTO, TIPOS_EMPREENDIMENTO } from "../config/constants.js";
import { getState } from "../state/store.js";
import { api } from "./api.js";
import { delay, clone, applyScenario, devEmptyList } from "./_mock.js";
import { empreendimentosVisiveis, linhasVisiveis, podeVerEmpreendimento } from "./_scope.js";
import { empreendimentoPorId } from "../mock/empreendimentos.js";
import { LINHAS } from "../mock/linhas.js";
import { normalize } from "../utils/dom.js";

/** Lista empreendimentos visíveis para a sessão, com filtro opcional. */
export async function listar({ linha = null, cidade = null, tipo = null, busca = "" } = {}) {
  if (!USE_MOCK) return api.get("/empreendimentos", { linha, cidade, tipo, busca });
  applyScenario();
  await delay();
  if (devEmptyList()) return [];

  const session = getState().session;
  let data = empreendimentosVisiveis(session);

  if (linha && linha !== "todos") data = data.filter((e) => e.linhaId === linha);
  if (cidade && cidade !== "todas") data = data.filter((e) => chaveCidade(e) === cidade);
  if (tipo && tipo !== "todos") data = data.filter((e) => e.tipo === tipo);

  if (busca) {
    const q = normalize(busca);
    data = data.filter((e) =>
      normalize(e.nome).includes(q) ||
      normalize(e.bairro).includes(q) ||
      normalize(e.cidade).includes(q)
    );
  }
  return clone(ordenarPorSituacao(data));
}

/** Lançamento → pré-lançamento → demais, mantendo a ordem original dentro de cada grupo. */
function ordenarPorSituacao(lista) {
  const rank = (e) => {
    const i = SITUACOES_EMPREENDIMENTO.indexOf(e.situacao);
    return i === -1 ? SITUACOES_EMPREENDIMENTO.length : i;
  };
  return lista.slice().sort((a, b) => rank(a) - rank(b));
}

export async function obter(id) {
  if (!USE_MOCK) return api.get(`/empreendimentos/${id}`);
  applyScenario();
  await delay();

  const session = getState().session;
  if (!podeVerEmpreendimento(session, id)) throw { code: ERROR_CODES.NAO_ENCONTRADO };
  return clone(empreendimentoPorId(id));
}

/** "Cidade|UF": chave estável do filtro por cidade. */
export function chaveCidade(e) {
  return `${e.cidade}|${e.uf}`;
}

/** Cidades dos empreendimentos visíveis, da que tem mais empreendimentos para a que tem menos. */
export async function cidadesDisponiveis() {
  if (!USE_MOCK) return api.get("/empreendimentos/cidades");
  applyScenario();
  await delay();
  const session = getState().session;
  const cont = new Map();
  for (const e of empreendimentosVisiveis(session)) {
    if (!e.cidade) continue;
    const id = chaveCidade(e);
    const c = cont.get(id) || { id, cidade: e.cidade, uf: e.uf, total: 0 };
    c.total++;
    cont.set(id, c);
  }
  return [...cont.values()].sort((a, b) => b.total - a.total || a.cidade.localeCompare(b.cidade, "pt-BR"));
}

/** Tipos do filtro: lista fixa, aparece mesmo sem empreendimento no tipo. */
export async function tiposDisponiveis() {
  return [...TIPOS_EMPREENDIMENTO];
}

/** Linhas liberadas para a sessão (para montar os chips de filtro). */
export async function linhasDisponiveis() {
  if (!USE_MOCK) return api.get("/empreendimentos/linhas");
  applyScenario();
  await delay();
  const session = getState().session;
  const ids = linhasVisiveis(session);
  // Regra do PDF: com 1 linha só, o filtro some. Com mais, mostra as 3 linhas da FAJ.
  if (ids.length <= 1) return clone(LINHAS.filter((l) => ids.includes(l.id)));
  return clone(LINHAS);
}
