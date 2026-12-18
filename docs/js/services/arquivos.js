/**
 * Serviço de arquivos individuais dentro de "pastas" do Drive.
 *
 * Pasta = `materialId` (quando o cadastro do material no Drive aponta pra
 * uma pasta) ou `fotoObraId` (sempre uma pasta mensal).
 *
 * No backend real:
 *   GET /materiais/:id/arquivos    → lista ordenada do conteúdo da pasta
 *   GET /materiais/:id/arquivos/:arquivoId/download → stream do arquivo,
 *     passa por validação de permissão e registra EventoDownload.
 */

import { USE_MOCK, ERROR_CODES } from "../config/constants.js";
import { api } from "./api.js";
import { delay, clone, applyScenario, devDownloadError, buildPlaceholderPdf } from "./_mock.js";
import { getState } from "../state/store.js";
import { podeVerEmpreendimento } from "./_scope.js";
import { arquivosDaPasta } from "../mock/arquivos.js";
import { MATERIAIS } from "../mock/materiais.js";
import { FOTOS_OBRA } from "../mock/fotos-obra.js";

function pastaEmpreendimentoId(pastaId) {
  const m = MATERIAIS.find((x) => x.id === pastaId);
  if (m) return m.empreendimentoId;
  const f = FOTOS_OBRA.find((x) => x.id === pastaId);
  if (f) return f.empreendimentoId;
  return null;
}

export async function listarArquivos(pastaId) {
  if (!USE_MOCK) return api.get(`/materiais/${pastaId}/arquivos`);
  applyScenario();
  await delay();

  const empId = pastaEmpreendimentoId(pastaId);
  if (!empId) throw { code: ERROR_CODES.NAO_ENCONTRADO };
  if (!podeVerEmpreendimento(getState().session, empId)) {
    throw { code: ERROR_CODES.NAO_ENCONTRADO };
  }
  return clone(arquivosDaPasta(pastaId));
}

export async function baixarArquivo(pastaId, arquivoId) {
  if (!USE_MOCK) {
    const res = await fetch(`/api/materiais/${pastaId}/arquivos/${arquivoId}/download`, { credentials: "include" });
    if (!res.ok) throw { code: ERROR_CODES.DOWNLOAD_FALHOU };
    return { blob: await res.blob(), filename: null };
  }

  applyScenario();
  await new Promise((r) => setTimeout(r, 700));
  if (devDownloadError()) throw { code: ERROR_CODES.DOWNLOAD_FALHOU };

  const arquivos = arquivosDaPasta(pastaId);
  const arq = arquivos.find((a) => a.id === arquivoId);
  if (!arq) throw { code: ERROR_CODES.NAO_ENCONTRADO };

  // Arquivo de exemplo: PDF abre como PDF; imagem com prévia baixa a prévia; o resto sai como .txt.
  const linhas = [
    "Portal FAJ Corretores — arquivo de exemplo",
    `Arquivo: ${arq.nome}`,
    `Tamanho do arquivo oficial: ${(arq.tamanho / 1048576).toFixed(1).replace(".", ",")} MB`,
    "O arquivo oficial será baixado do Drive quando o portal estiver no ar.",
  ];
  if (arq.tipo === "application/pdf") {
    return { blob: buildPlaceholderPdf(linhas), filename: arq.nome };
  }
  // Imagem com prévia leve: baixa a prévia (1280 px), identificada no nome.
  if (arq.thumbnailUrl) {
    const res = await fetch(arq.thumbnailUrl);
    if (!res.ok) throw { code: ERROR_CODES.DOWNLOAD_FALHOU };
    return { blob: await res.blob(), filename: arq.nome.replace(/\.[^.]+$/, "") + " (prévia).jpg" };
  }
  const blob = new Blob([linhas.join("\n") + "\n"], { type: "text/plain" });
  return { blob, filename: `${arq.nome}.txt` };
}

/** Dispara o download no navegador. */
export async function baixarENomearArquivo(pastaId, arquivoId) {
  const { blob, filename } = await baixarArquivo(pastaId, arquivoId);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename || "arquivo.txt";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
