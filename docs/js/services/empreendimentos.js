/** Serviço de empreendimentos. Aplica regras de visibilidade. */

import { USE_MOCK, ERROR_CODES, SITUACOES_EMPREENDIMENTO } from "../config/constants.js";
import { getState } from "../state/store.js";
import { api } from "./api.js";
import { delay, clone, applyScenario, devEmptyList } from "./_mock.js";
import { empreendimentosVisiveis, linhasVisiveis, podeVerEmpreendimento } from "./_scope.js";
import { empreendimentoPorId } from "../mock/empreendimentos.js";
import { LINHAS } from "../mock/linhas.js";
import { normalize } from "../utils/dom.js";

/** Lista empreendimentos visíveis para a sessão, com filtro opcional. */
export async function listar({ linha = null, busca = "" } = {}) {
  if (!USE_MOCK) return api.get("/empreendimentos", { linha, busca });
  applyScenario();
  await delay();
  if (devEmptyList()) return [];

  const session = getState().session;
  let data = empreendimentosVisiveis(session);

  if (linha && linha !== "todos") data = data.filter((e) => e.linhaId === linha);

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

/** Linhas liberadas para a sessão (para montar os chips de filtro). */
export async function linhasDisponiveis() {
  if (!USE_MOCK) return api.get("/empreendimentos/linhas");
  applyScenario();
  await delay();
  const session = getState().session;
  const ids = linhasVisiveis(session);
  return clone(LINHAS.filter((l) => ids.includes(l.id)));
}
