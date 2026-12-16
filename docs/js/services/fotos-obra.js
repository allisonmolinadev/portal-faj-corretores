/** Fotos de obra por empreendimento. */

import { USE_MOCK, ERROR_CODES } from "../config/constants.js";
import { api } from "./api.js";
import { delay, clone, applyScenario, devDownloadError } from "./_mock.js";
import { getState } from "../state/store.js";
import { podeVerEmpreendimento } from "./_scope.js";
import { fotosPorEmpreendimento } from "../mock/fotos-obra.js";

export async function listar(empreendimentoId) {
  if (!USE_MOCK) return api.get(`/empreendimentos/${empreendimentoId}/fotos-obra`);
  applyScenario();
  await delay();
  const session = getState().session;
  if (!podeVerEmpreendimento(session, empreendimentoId)) throw { code: ERROR_CODES.NAO_ENCONTRADO };
  return clone(fotosPorEmpreendimento(empreendimentoId));
}

/** Simula o download da pasta mensal (vem como .zip no backend). */
export async function baixar(fotoId) {
  applyScenario();
  await new Promise((r) => setTimeout(r, 900));
  if (devDownloadError()) throw { code: ERROR_CODES.DOWNLOAD_FALHOU };

  const content = `Portal FAJ Corretores — fotos de obra (exemplo)\nFoto id: ${fotoId}\n`;
  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${fotoId}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
