/**
 * CRUD do painel de gestão (in-memory, só no mock).
 *
 * Cada submódulo expõe `listar`, `obter`, `criar`, `atualizar`, `desativar`.
 * No backend real, basta trocar para chamadas ao `api.js`.
 */

import { USE_MOCK, ERROR_CODES } from "../config/constants.js";
import { api } from "./api.js";
import { delay, clone, applyScenario } from "./_mock.js";
import { getState } from "../state/store.js";
import { isEquipeFaj } from "./_scope.js";

import { EMPREENDIMENTOS } from "../mock/empreendimentos.js";
import { MATERIAIS } from "../mock/materiais.js";
import { COMUNICADOS } from "../mock/comunicados.js";
import { COMPROMISSOS } from "../mock/compromissos.js";
import { IMOBILIARIAS } from "../mock/imobiliarias.js";
import { CORRETORES } from "../mock/corretores.js";
import { MEMBROS_EQUIPE } from "../mock/equipe.js";
import { CATEGORIAS } from "../mock/categorias.js";
import { LINHAS } from "../mock/linhas.js";

function assertEquipe() {
  if (!isEquipeFaj(getState().session)) throw { code: ERROR_CODES.VALIDACAO };
}

function newId(prefix) {
  return prefix + "-" + Math.random().toString(36).slice(2, 8);
}

function nowIso() { return new Date().toISOString(); }

function makeCrud(prefix, store, { validate, defaults = () => ({}) } = {}) {
  return {
    listar: async () => {
      if (!USE_MOCK) return api.get(`/gestao/${prefix}`);
      applyScenario(); await delay(); assertEquipe();
      return clone(store);
    },
    obter: async (id) => {
      if (!USE_MOCK) return api.get(`/gestao/${prefix}/${id}`);
      applyScenario(); await delay(); assertEquipe();
      const it = store.find((x) => x.id === id);
      if (!it) throw { code: ERROR_CODES.NAO_ENCONTRADO };
      return clone(it);
    },
    criar: async (payload) => {
      if (!USE_MOCK) return api.post(`/gestao/${prefix}`, payload);
      applyScenario(); await delay(); assertEquipe();
      if (validate) validate(payload);
      const item = { id: newId(prefix), createdAt: nowIso(), ...defaults(), ...payload };
      store.unshift(item);
      return clone(item);
    },
    atualizar: async (id, payload) => {
      if (!USE_MOCK) return api.patch(`/gestao/${prefix}/${id}`, payload);
      applyScenario(); await delay(); assertEquipe();
      if (validate) validate(payload);
      const i = store.findIndex((x) => x.id === id);
      if (i === -1) throw { code: ERROR_CODES.NAO_ENCONTRADO };
      store[i] = { ...store[i], ...payload, updatedAt: nowIso() };
      return clone(store[i]);
    },
    desativar: async (id) => {
      if (!USE_MOCK) return api.post(`/gestao/${prefix}/${id}/desativar`);
      applyScenario(); await delay(); assertEquipe();
      const i = store.findIndex((x) => x.id === id);
      if (i === -1) throw { code: ERROR_CODES.NAO_ENCONTRADO };
      store[i].status = store[i].status === "ativo" ? "desativado" : "ativo";
      store[i].updatedAt = nowIso();
      return clone(store[i]);
    },
  };
}

// ----- Empreendimentos
export const empreendimentos = makeCrud("emp", EMPREENDIMENTOS, {
  validate: (p) => {
    if (!p.nome) throw { code: ERROR_CODES.VALIDACAO, message: "Nome obrigatório." };
    if (!p.linhaId) throw { code: ERROR_CODES.VALIDACAO, message: "Linha obrigatória." };
  },
  defaults: () => ({ status: "ativo", updatedAt: nowIso() }),
});

// ----- Materiais
export const materiais = makeCrud("mat", MATERIAIS, {
  validate: (p) => {
    if (!p.empreendimentoId) throw { code: ERROR_CODES.VALIDACAO, message: "Empreendimento obrigatório." };
    if (!p.categoriaId) throw { code: ERROR_CODES.VALIDACAO, message: "Categoria obrigatória." };
    if (!p.nome) throw { code: ERROR_CODES.VALIDACAO, message: "Nome obrigatório." };
    if (p.categoriaId === "fotos" && !p.mesReferencia) {
      throw { code: ERROR_CODES.VALIDACAO, message: "Mês de referência obrigatório para fotos de obra." };
    }
  },
  defaults: () => ({ updatedAt: nowIso() }),
});

// ----- Comunicados
export const comunicados = makeCrud("com", COMUNICADOS, {
  validate: (p) => {
    if (!p.titulo) throw { code: ERROR_CODES.VALIDACAO, message: "Título obrigatório." };
    if (!p.categoria) throw { code: ERROR_CODES.VALIDACAO, message: "Categoria obrigatória." };
    if (!p.texto) throw { code: ERROR_CODES.VALIDACAO, message: "Texto obrigatório." };
  },
  defaults: () => ({ publishedAt: nowIso(), importancia: "normal", enviarPara: "todas" }),
});

// ----- Agenda (compromissos)
export const compromissos = makeCrud("cp", COMPROMISSOS, {
  validate: (p) => {
    if (!p.titulo) throw { code: ERROR_CODES.VALIDACAO, message: "Título obrigatório." };
    if (!p.data) throw { code: ERROR_CODES.VALIDACAO, message: "Data obrigatória." };
    if (!p.hora) throw { code: ERROR_CODES.VALIDACAO, message: "Horário obrigatório." };
    if (p.tipo === "treinamento") {
      const inv = p.imobiliariasConvidadas || [];
      if (inv.length === 0) {
        throw { code: ERROR_CODES.VALIDACAO, message: "Escolha pelo menos uma imobiliária para publicar o treinamento." };
      }
    }
  },
  defaults: () => ({ publishedAt: nowIso(), lembrete: "1d" }),
});

// ----- Imobiliárias
export const imobiliarias = makeCrud("im", IMOBILIARIAS, {
  validate: (p) => {
    if (!p.nome) throw { code: ERROR_CODES.VALIDACAO, message: "Nome obrigatório." };
    if (!p.linhas || p.linhas.length === 0) {
      throw { code: ERROR_CODES.VALIDACAO, message: "Escolha pelo menos uma linha." };
    }
  },
  defaults: () => ({ status: "ativo", produtosEspecificos: [] }),
});

// ----- Corretores (enviar convite = criar com status "ativo")
export const corretores = {
  ...makeCrud("c", CORRETORES, {
    validate: (p) => {
      if (!p.nome) throw { code: ERROR_CODES.VALIDACAO, message: "Nome obrigatório." };
      if (!p.email) throw { code: ERROR_CODES.VALIDACAO, message: "E-mail obrigatório." };
      if (!p.imobiliariaId) throw { code: ERROR_CODES.VALIDACAO, message: "Imobiliária obrigatória." };
    },
    defaults: () => ({ status: "ativo", lastLoginAt: null }),
  }),
  enviarConvite: async (payload) => corretores.criar(payload),
};

// ----- Equipe (membros)
export const equipe = {
  ...makeCrud("mb", MEMBROS_EQUIPE, {
    validate: (p) => {
      if (!p.nome) throw { code: ERROR_CODES.VALIDACAO };
      if (!p.email) throw { code: ERROR_CODES.VALIDACAO };
      if (!p.perfilBase) throw { code: ERROR_CODES.VALIDACAO };
    },
    defaults: () => ({ status: "ativo", lastLoginAt: null }),
  }),
  enviarConvite: async (payload) => equipe.criar(payload),
  atualizarPermissoes: async (id, permissions) => {
    if (!USE_MOCK) return api.patch(`/gestao/equipe/${id}/permissoes`, permissions);
    applyScenario(); await delay(); assertEquipe();
    const i = MEMBROS_EQUIPE.findIndex((m) => m.id === id);
    if (i === -1) throw { code: ERROR_CODES.NAO_ENCONTRADO };
    MEMBROS_EQUIPE[i].permissions = { ...MEMBROS_EQUIPE[i].permissions, ...permissions };
    return clone(MEMBROS_EQUIPE[i]);
  },
};

// ----- Catálogos de apoio (dropdowns do painel)
export async function catalogos() {
  if (!USE_MOCK) return api.get("/gestao/catalogos");
  applyScenario(); await delay(); assertEquipe();
  return {
    linhas: clone(LINHAS),
    categorias: clone(CATEGORIAS),
    empreendimentos: clone(EMPREENDIMENTOS),
    imobiliarias: clone(IMOBILIARIAS),
  };
}
