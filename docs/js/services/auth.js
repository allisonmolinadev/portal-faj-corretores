/**
 * Serviço de autenticação.
 *
 * No modo mock:
 *   - Login valida contra uma lista de e-mails conhecidos (ver CREDENCIAIS).
 *     Qualquer senha com ≥ 8 caracteres é aceita.
 *   - "Esqueci minha senha" sempre devolve sucesso (para não enumerar contas).
 *   - "Criar nova senha" valida token mínimo + senha ≥ 8.
 *   - Sessão persiste em sessionStorage (chave `faj.session`) para sobreviver
 *     a reloads do navegador.
 *
 * Quando o backend entrar, basta trocar `USE_MOCK = false`.
 */

import { USE_MOCK, ERROR_CODES, MOCK_DELAY } from "../config/constants.js";
import { USUARIOS_MOCK } from "../mock/usuarios.js";
import { CORRETORES } from "../mock/corretores.js";
import { MEMBROS_EQUIPE } from "../mock/equipe.js";
import { api } from "./api.js";

const SESSION_KEY = "faj.session";

const delay = () => new Promise((r) => setTimeout(r, MOCK_DELAY.min + Math.random() * (MOCK_DELAY.max - MOCK_DELAY.min)));

/**
 * Credenciais mock aceitas: e-mail → perfil-chave de USUARIOS_MOCK.
 * Todas as senhas são aceitas desde que tenham ≥ 8 caracteres.
 */
const CREDENCIAIS = {
  "camila@vitrineimoveis.com.br":        "corretor_simples",
  "rafael@premierimoveis.com.br":        "corretor_3linhas",
  "andre@novaeraimoveis.com.br":         "corretor_realiza",
  "contato@premierimoveis.com.br":       "imobiliaria",
  "eduardo@fajempreendimentos.com.br":   "admin",
  "marcos@fajempreendimentos.com.br":    "gestor_comercial",
  "julia@fajempreendimentos.com.br":     "marketing",
};

/** Lê a sessão persistida (ou null). */
export function restoreSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function persistSession(user) {
  try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(user)); } catch {}
}

function clearPersistedSession() {
  try { sessionStorage.removeItem(SESSION_KEY); } catch {}
}

/** Login. Lança LOGIN_INVALIDO ou ACESSO_DESATIVADO. */
export async function login({ email, password }) {
  if (!USE_MOCK) {
    const user = await api.post("/auth/login", { email, password });
    persistSession(user);
    return user;
  }

  await delay();
  const norm = String(email || "").trim().toLowerCase();
  const chave = CREDENCIAIS[norm];
  if (!chave || !password || password.length < 8) {
    throw { code: ERROR_CODES.LOGIN_INVALIDO };
  }

  const user = USUARIOS_MOCK[chave];
  if (!user) throw { code: ERROR_CODES.LOGIN_INVALIDO };

  // Corretor desativado → ACESSO_DESATIVADO.
  if (user.perfil === "corretor") {
    const c = CORRETORES.find((x) => x.id === user.id);
    if (c && c.status !== "ativo") throw { code: ERROR_CODES.ACESSO_DESATIVADO };
  }
  // Equipe FAJ desativada → ACESSO_DESATIVADO.
  if (["admin", "gestor_comercial", "marketing"].includes(user.perfil)) {
    const m = MEMBROS_EQUIPE.find((x) => x.id === user.id);
    if (m && m.status !== "ativo") throw { code: ERROR_CODES.ACESSO_DESATIVADO };
  }

  persistSession(user);
  return user;
}

/** Logout. Limpa a sessão local; no backend, invalida o cookie. */
export async function logout() {
  if (!USE_MOCK) await api.post("/auth/logout");
  clearPersistedSession();
}

/** Envia e-mail de redefinição. Sempre devolve ok (não enumera contas). */
export async function esqueciSenha({ email }) {
  if (!USE_MOCK) return api.post("/auth/esqueci-senha", { email });
  await delay();
  return { ok: true };
}

/** Cria nova senha a partir do link enviado por e-mail. */
export async function criarSenha({ token, password }) {
  if (!USE_MOCK) return api.post("/auth/criar-senha", { token, password });
  await delay();
  if (!password || password.length < 8) throw { code: ERROR_CODES.VALIDACAO, message: "Use pelo menos 8 caracteres." };
  // No mock, token é aceito sempre que presente. Backend valida validade e expiração (1h).
  if (!token || token.length < 4) throw { code: ERROR_CODES.VALIDACAO, message: "Link inválido ou expirado." };
  return { ok: true };
}

/** Quem sou eu. Usado no boot do app quando já há sessão. */
export async function getMe() {
  if (!USE_MOCK) return api.get("/auth/me");
  await delay();
  const persisted = restoreSession();
  if (persisted) return { ...persisted };
  // Fallback: usado pelo modo dev quando aplica perfil direto na store.
  return null;
}

/** Lista de e-mails aceitos — exposta para a dica da tela de login. */
export function emailsAceitos() {
  return Object.keys(CREDENCIAIS);
}
