/** Materiais: listagem, badges de "Novo"/"Atualizado" e download simulado. */

import { USE_MOCK, ERROR_CODES, WINDOW_NOVIDADE_DIAS } from "../config/constants.js";
import { api } from "./api.js";
import { delay, clone, applyScenario, devDownloadError } from "./_mock.js";
import { getState } from "../state/store.js";
import { podeVerEmpreendimento } from "./_scope.js";
import { MATERIAIS, materiaisPorEmpreendimento } from "../mock/materiais.js";
import { CATEGORIAS, categoriaPorId } from "../mock/categorias.js";
import { empreendimentoPorId } from "../mock/empreendimentos.js";
import { today } from "../utils/format.js";
import { normalize } from "../utils/dom.js";

/**
 * Lista materiais de um empreendimento, agrupados por categoria.
 * Devolve uma linha por categoria conhecida (mesmo sem arquivo),
 * calcula os selos "Novo"/"Atualizado" na data de referência do mock.
 */
export async function listarDoEmpreendimento(empreendimentoId) {
  if (!USE_MOCK) return api.get(`/empreendimentos/${empreendimentoId}/materiais`);
  applyScenario();
  await delay();

  const session = getState().session;
  if (!podeVerEmpreendimento(session, empreendimentoId)) throw { code: ERROR_CODES.NAO_ENCONTRADO };

  const nowTs = today().getTime();
  const windowMs = WINDOW_NOVIDADE_DIAS * 86400000;

  const porCategoria = new Map();
  for (const m of materiaisPorEmpreendimento(empreendimentoId)) {
    const curr = porCategoria.get(m.categoriaId);
    if (!curr || new Date(m.updatedAt) > new Date(curr.updatedAt)) porCategoria.set(m.categoriaId, m);
  }

  return CATEGORIAS.map((cat) => {
    const material = porCategoria.get(cat.id) || null;
    if (!material || !material.arquivo) {
      return {
        categoriaId: cat.id,
        categoria: cat,
        material: material ? clone(material) : null,
        disponivel: false,
        selos: [],
      };
    }
    const ageCreate = nowTs - new Date(material.createdAt).getTime();
    const ageUpdate = nowTs - new Date(material.updatedAt).getTime();
    const isNovo = ageCreate >= 0 && ageCreate < windowMs
                   && new Date(material.createdAt).getTime() === new Date(material.updatedAt).getTime();
    const isAtualizado = !isNovo && ageUpdate >= 0 && ageUpdate < windowMs;
    const selos = [];
    if (isNovo) selos.push("novo");
    if (isAtualizado) selos.push("atualizado");
    return {
      categoriaId: cat.id,
      categoria: cat,
      material: clone(material),
      disponivel: true,
      selos,
    };
  });
}

/**
 * Materiais atualizados recentemente (bloco do Início).
 * Pega os últimos N materiais visíveis para a sessão, por updatedAt desc.
 */
export async function atualizadosRecentemente({ limite = 5 } = {}) {
  if (!USE_MOCK) return api.get("/materiais/recentes", { limite });
  applyScenario();
  await delay();

  const session = getState().session;
  const visiveis = new Set();
  for (const m of MATERIAIS) {
    if (!m.arquivo) continue;
    const emp = empreendimentoPorId(m.empreendimentoId);
    if (!emp || emp.status !== "ativo") continue;
    if (podeVerEmpreendimento(session, emp.id)) visiveis.add(m.id);
  }
  const lista = MATERIAIS
    .filter((m) => visiveis.has(m.id))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, limite)
    .map((m) => ({
      material: clone(m),
      categoria: categoriaPorId(m.categoriaId),
      empreendimento: clone(empreendimentoPorId(m.empreendimentoId)),
    }));
  return lista;
}

/** Empreendimentos cujos materiais mudaram nos últimos 7 dias (selo "Atualizado" no card do Início). */
export async function empreendimentosComAtualizacaoRecente() {
  if (!USE_MOCK) return api.get("/empreendimentos/atualizacao-recente");
  applyScenario();
  await delay();

  const session = getState().session;
  const nowTs = today().getTime();
  const windowMs = WINDOW_NOVIDADE_DIAS * 86400000;

  const ids = new Set();
  for (const m of MATERIAIS) {
    const emp = empreendimentoPorId(m.empreendimentoId);
    if (!emp || emp.status !== "ativo") continue;
    if (!podeVerEmpreendimento(session, emp.id)) continue;
    const age = nowTs - new Date(m.updatedAt).getTime();
    if (age >= 0 && age < windowMs) ids.add(emp.id);
  }
  return [...ids];
}

/**
 * Simula o download do material. Troca o botão para "Baixando...", espera e
 * entrega um arquivo pequeno gerado pelo navegador (Blob). Se o cenário
 * dev "erro_download" estiver ativo, falha com a copy do PDF.
 */
export async function baixar(materialId) {
  if (!USE_MOCK) {
    const res = await fetch(`/api/materiais/${materialId}/download`, { credentials: "include" });
    if (!res.ok) throw { code: ERROR_CODES.DOWNLOAD_FALHOU };
    const blob = await res.blob();
    return { blob, filename: suggestedNameFor(materialId) };
  }

  applyScenario();
  await new Promise((r) => setTimeout(r, 900));

  if (devDownloadError()) throw { code: ERROR_CODES.DOWNLOAD_FALHOU };

  const material = MATERIAIS.find((m) => m.id === materialId);
  if (!material || !material.arquivo) throw { code: ERROR_CODES.NAO_ENCONTRADO };

  const content =
    `Portal FAJ Corretores — arquivo de exemplo\n` +
    `Material: ${material.nome}\n` +
    `Material id: ${material.id}\n` +
    `Gerado em: ${new Date().toISOString()}\n` +
    `Observação: na versão final este conteúdo vem do Drive via backend.\n`;
  const blob = new Blob([content], { type: "text/plain" });

  return { blob, filename: suggestedNameFor(materialId, material) };
}

function suggestedNameFor(materialId, material) {
  const base = normalize(material?.nome || materialId)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${base}.txt`;
}

/** Dispara o download no navegador (uso típico da tela). */
export async function baixarENomear(materialId) {
  const { blob, filename } = await baixar(materialId);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
