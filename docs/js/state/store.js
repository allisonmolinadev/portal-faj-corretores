/**
 * Store mínima observável.
 *
 * Mantém sessão, tema, notificações não lidas e estado do modo dev.
 * Páginas se inscrevem com `subscribe` ou `watch(path, cb)` para reagir a
 * mudanças.
 */

import { STORAGE_KEYS } from "../config/constants.js";
import { prefersDark, watchSystemTheme } from "../utils/device.js";

const listeners = new Set();

const state = {
  session: null,          // { user, profile, imobiliaria, permissions }
  theme: readTheme(),      // "light" | "dark" | "auto"
  effectiveTheme: null,   // "light" | "dark" (o aplicado)
  notificacoesNaoLidas: 0,
  dev: {
    enabled: new URLSearchParams(location.search).get("dev") === "1",
    profile: localStorage.getItem(STORAGE_KEYS.devProfile) || "corretor_simples",
    scenario: localStorage.getItem(STORAGE_KEYS.devScenario) || "normal",
  },
  online: navigator.onLine,
};

function readTheme() {
  const v = localStorage.getItem(STORAGE_KEYS.theme);
  return v === "light" || v === "dark" || v === "auto" ? v : "light";
}

function resolveTheme(theme) {
  return theme === "auto" ? (prefersDark() ? "dark" : "light") : theme;
}

function notify() {
  for (const cb of listeners) cb(state);
}

/** Lê o estado atual (readonly fora, mas o objeto é o mesmo — não mutar direto). */
export function getState() {
  return state;
}

/** Observa qualquer mudança. */
export function subscribe(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** Muta chaves e notifica. */
export function setState(patch) {
  Object.assign(state, patch);
  notify();
}

/** Define sessão. */
export function setSession(session) {
  state.session = session;
  notify();
}

export function clearSession() {
  state.session = null;
  notify();
}

/** Define o tema. Aplica no DOM e salva. */
export function setTheme(theme) {
  state.theme = theme;
  localStorage.setItem(STORAGE_KEYS.theme, theme);
  applyTheme();
  notify();
}

export function applyTheme() {
  const eff = resolveTheme(state.theme);
  state.effectiveTheme = eff;
  document.documentElement.setAttribute("data-theme", eff);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", eff === "dark" ? "#040b24" : "#f4f6fb");
}

/** Inicializa a store: aplica tema e observa sistema. */
export function initStore() {
  applyTheme();
  watchSystemTheme(() => {
    if (state.theme === "auto") applyTheme();
  });
  window.addEventListener("online",  () => setState({ online: true }));
  window.addEventListener("offline", () => setState({ online: false }));
}

/** Dev mode helpers. */
export function setDevProfile(profile) {
  state.dev.profile = profile;
  localStorage.setItem(STORAGE_KEYS.devProfile, profile);
  notify();
}

export function setDevScenario(scenario) {
  state.dev.scenario = scenario;
  localStorage.setItem(STORAGE_KEYS.devScenario, scenario);
  notify();
}

export function setNotificacoesNaoLidas(n) {
  state.notificacoesNaoLidas = n;
  notify();
}
