/**
 * Métricas de "Uso do portal".
 * Calculadas sobre eventos de acesso, download e leitura.
 */

import { USE_MOCK } from "../config/constants.js";
import { api } from "./api.js";
import { delay, clone, applyScenario } from "./_mock.js";
import { getState } from "../state/store.js";
import { isEquipeFaj } from "./_scope.js";

import { EVENTOS_ACESSO, EVENTOS_DOWNLOAD } from "../mock/eventos.js";
import { CORRETORES } from "../mock/corretores.js";
import { MATERIAIS } from "../mock/materiais.js";
import { EMPREENDIMENTOS } from "../mock/empreendimentos.js";
import { IMOBILIARIAS } from "../mock/imobiliarias.js";
import { LEITURAS_COMUNICADO, COMUNICADOS } from "../mock/comunicados.js";
import { today } from "../utils/format.js";

function periodoDias(periodo) {
  if (periodo === "7")  return 7;
  if (periodo === "30") return 30;
  if (periodo === "90") return 90;
  return 30;
}

function entreNoPeriodo(iso, diasAtras) {
  if (!iso) return false;
  const limite = today().getTime() - diasAtras * 86400000;
  return new Date(iso).getTime() >= limite;
}

function filtrarCorretoresPorFiltros(filtros) {
  const { imobiliaria } = filtros;
  return CORRETORES.filter((c) => {
    if (c.status !== "ativo") return false;
    if (imobiliaria && imobiliaria !== "todas" && c.imobiliariaId !== imobiliaria) return false;
    return true;
  });
}

function materialDaLinhaEEmpreendimento(material, filtros) {
  const emp = EMPREENDIMENTOS.find((e) => e.id === material.empreendimentoId);
  if (!emp) return false;
  if (filtros.empreendimento && filtros.empreendimento !== "todos" && emp.id !== filtros.empreendimento) return false;
  if (filtros.linha && filtros.linha !== "todas" && emp.linhaId !== filtros.linha) return false;
  return true;
}

export async function painel(filtros = {}) {
  if (!USE_MOCK) return api.get("/gestao/uso", filtros);
  applyScenario(); await delay();
  if (!isEquipeFaj(getState().session)) return null;

  const dias = periodoDias(filtros.periodo);
  const corretores = filtrarCorretoresPorFiltros(filtros);
  const corretorIds = new Set(corretores.map((c) => c.id));

  // Corretores ativos no período
  const idsAtivosNoPeriodo = new Set(
    EVENTOS_ACESSO
      .filter((a) => corretorIds.has(a.corretorId) && entreNoPeriodo(a.at, dias))
      .map((a) => a.corretorId)
  );
  const corretoresAtivos = idsAtivosNoPeriodo.size;

  // Nunca acessaram
  const idsComAcesso = new Set(EVENTOS_ACESSO.map((a) => a.corretorId));
  const nuncaAcessaram = corretores.filter((c) => !idsComAcesso.has(c.id) && !c.lastLoginAt);

  // Sem acesso há 15 dias
  const limite15 = today().getTime() - 15 * 86400000;
  const sem15Dias = corretores.filter((c) => {
    if (!c.lastLoginAt) return false;
    return new Date(c.lastLoginAt).getTime() < limite15;
  });

  // Materiais mais baixados (no período, com filtros de linha/empreendimento)
  const contDown = new Map();
  for (const d of EVENTOS_DOWNLOAD) {
    if (!corretorIds.has(d.corretorId)) continue;
    if (!entreNoPeriodo(d.at, dias)) continue;
    const material = MATERIAIS.find((m) => m.id === d.materialId);
    if (!material || !materialDaLinhaEEmpreendimento(material, filtros)) continue;
    contDown.set(d.materialId, (contDown.get(d.materialId) || 0) + 1);
  }
  const maisBaixados = [...contDown.entries()]
    .map(([id, downloads]) => {
      const m = MATERIAIS.find((x) => x.id === id);
      const e = EMPREENDIMENTOS.find((x) => x.id === m.empreendimentoId);
      return { materialId: id, materialNome: m.nome, empreendimentoId: e.id, empreendimentoNome: e.nome, downloads };
    })
    .sort((a, b) => b.downloads - a.downloads)
    .slice(0, 10);

  // Materiais sem download no período (dentro dos filtros)
  const materiaisFiltrados = MATERIAIS.filter((m) => m.arquivo && materialDaLinhaEEmpreendimento(m, filtros));
  const semDownload = materiaisFiltrados
    .filter((m) => !contDown.has(m.id))
    .map((m) => {
      const e = EMPREENDIMENTOS.find((x) => x.id === m.empreendimentoId);
      return { materialId: m.id, materialNome: m.nome, empreendimentoId: e.id, empreendimentoNome: e.nome };
    });

  // Versão mais recente: para cada material, quantos corretores baixaram a versão atual (updatedAt)
  const versaoMaisRecente = materiaisFiltrados.map((m) => {
    const corretoresQueBaixaramVersaoAtual = new Set(
      EVENTOS_DOWNLOAD
        .filter((d) => d.materialId === m.id && corretorIds.has(d.corretorId) && d.materialVersao === m.updatedAt)
        .map((d) => d.corretorId)
    );
    return {
      materialId: m.id,
      materialNome: m.nome,
      totalCorretoresEscopo: corretorIds.size,
      corretoresComVersaoAtual: corretoresQueBaixaramVersaoAtual.size,
    };
  });

  // Imobiliárias sem acesso (nenhum corretor logou no período)
  const imobsSemAcesso = IMOBILIARIAS.filter((im) => {
    const corretoresDaIm = CORRETORES.filter((c) => c.imobiliariaId === im.id && c.status === "ativo");
    return corretoresDaIm.every((c) => !idsAtivosNoPeriodo.has(c.id));
  });

  // Leitura de comunicados no período (dentro do escopo de corretores)
  const leituraPorComunicado = COMUNICADOS.map((c) => {
    const leituras = LEITURAS_COMUNICADO.filter((l) => l.comunicadoId === c.id && corretorIds.has(l.corretorId));
    const visualizou = leituras.length;
    const confirmou = leituras.filter((l) => l.confirmadoEm).length;
    return {
      comunicadoId: c.id,
      titulo: c.titulo,
      importancia: c.importancia,
      visualizou,
      confirmou,
      requerConfirmacao: c.importancia === "critico",
    };
  }).sort((a, b) => b.visualizou - a.visualizou).slice(0, 10);

  return clone({
    filtros: { periodo: filtros.periodo || "30", ...filtros },
    indicadores: {
      corretoresAtivos,
      totalCorretores: corretores.length,
      nuncaAcessaramCount: nuncaAcessaram.length,
      sem15DiasCount: sem15Dias.length,
    },
    nuncaAcessaram: nuncaAcessaram.map(toCorretorView),
    sem15Dias: sem15Dias.map(toCorretorView),
    maisBaixados,
    semDownload,
    versaoMaisRecente,
    imobsSemAcesso: imobsSemAcesso.map((im) => ({ id: im.id, nome: im.nome })),
    leituraComunicados: leituraPorComunicado,
  });
}

function toCorretorView(c) {
  const im = IMOBILIARIAS.find((x) => x.id === c.imobiliariaId);
  return { id: c.id, nome: c.nome, email: c.email, imobiliariaNome: im?.nome || null, lastLoginAt: c.lastLoginAt };
}
