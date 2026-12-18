/**
 * Perfis de exemplo usados pelo modo dev.
 *
 * Formato espelha o que `/auth/me` deve devolver no backend.
 * `session.id` identifica a entidade da sessão:
 *   - corretor → id do corretor (match com `CORRETORES[].id`)
 *   - imobiliária (login da imobiliária) → id da imobiliária
 *   - equipe FAJ → id do membro
 */

import { PROFILES, PERMS } from "../config/constants.js";
import { corretorPorId } from "./corretores.js";
import { imobiliariaPorId } from "./imobiliarias.js";
import { membroPorId } from "./equipe.js";

function corretorSession(id) {
  const c = corretorPorId(id);
  const im = imobiliariaPorId(c.imobiliariaId);
  return {
    id: c.id,
    nome: c.nome,
    email: c.email,
    perfil: PROFILES.CORRETOR,
    imobiliaria: im ? { id: im.id, nome: im.nome, linhas: im.linhas, produtosEspecificos: im.produtosEspecificos } : null,
    permissions: null,
  };
}

function imobiliariaSession(id) {
  const im = imobiliariaPorId(id);
  return {
    id: im.id,
    nome: im.nome,
    email: `contato@${im.nome.toLowerCase().replace(/[^a-z]/g, "")}.com.br`,
    perfil: PROFILES.IMOBILIARIA,
    imobiliaria: { id: im.id, nome: im.nome, linhas: im.linhas, produtosEspecificos: im.produtosEspecificos },
    permissions: null,
  };
}

function equipeSession(id) {
  const m = membroPorId(id);
  return {
    id: m.id,
    nome: m.nome,
    email: m.email,
    perfil: m.perfil,
    imobiliaria: null,
    permissions: m.permissions,
  };
}

/** Lazy — avaliados só quando `USUARIOS_MOCK[chave]` é lido. */
export const USUARIOS_MOCK = {
  get corretor_simples()  { return corretorSession("c-001"); },
  get corretor_3linhas()  { return corretorSession("c-002"); },
  get corretor_realiza()  { return corretorSession("c-008"); },
  get imobiliaria()       { return imobiliariaSession("im-02"); },
  get admin()             { return equipeSession("mb-10"); },
  get gestor_comercial()  { return equipeSession("mb-11"); },
  get marketing()         { return equipeSession("mb-12"); },
};

export const DEV_PROFILES = [
  { value: "corretor_simples",  label: "Corretor — 1 linha" },
  { value: "corretor_3linhas",  label: "Corretor — 3 linhas" },
  { value: "corretor_realiza",  label: "Corretor — só FAJ Realiza" },
  { value: "imobiliaria",       label: "Login da imobiliária" },
  { value: "admin",             label: "Administrador geral" },
  { value: "gestor_comercial",  label: "Gestor comercial" },
  { value: "marketing",         label: "Marketing" },
];

export const DEV_SCENARIOS = [
  { value: "normal",            label: "Normal" },
  { value: "lista_vazia",       label: "Lista vazia" },
  { value: "erro_download",     label: "Erro de download" },
  { value: "sem_internet",      label: "Sem internet" },
  { value: "sessao_expirada",   label: "Sessão expirada" },
  { value: "primeiro_acesso",   label: "Primeiro acesso" },
];
