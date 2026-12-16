/**
 * Bootstrap do portal.
 *
 * - Aplica o tema antes do primeiro render (ver tag inline no index.html).
 * - Restaura a sessão de `sessionStorage` se existir, ou aplica o perfil
 *   do modo dev quando `?dev=1` está ativo.
 * - Alterna entre o layout público (telas de auth, standalone) e o app shell
 *   privado quando o router decide a rota.
 */

import { initStore, setSession, clearSession, setNotificacoesNaoLidas, getState, subscribe } from "./state/store.js";
import { appShell } from "./ui/app-shell.js";
import { mountDevPanel } from "./ui/dev-mode.js";
import { mountInstallPrompt } from "./ui/install-prompt.js";
import { mountPrivacyPrompt } from "./ui/privacy-prompt.js";
import { mountOfflineBanner } from "./ui/offline-banner.js";
import { showError } from "./ui/toast.js";
import { startRouter } from "./router.js";
import { restoreSession } from "./services/auth.js";
import { contarNaoLidas } from "./services/notificacoes.js";
import { ERROS } from "./config/copy.js";
import { ERROR_CODES } from "./config/constants.js";
import { USUARIOS_MOCK } from "./mock/usuarios.js";

const root = document.getElementById("root");

/**
 * Layout corrente ("auth" | "app" | null). Reutilizamos a mesma shell quando
 * a rota muda de uma página privada para outra, para evitar remonta e manter
 * foco/scroll da topbar.
 */
let currentMode = null;
let outletEl = null; // <main> onde montamos a view privada

function mountApp() {
  if (currentMode === "app" && root.querySelector("#outlet")) return;
  currentMode = "app";
  const outlet = document.createElement("div");
  outlet.setAttribute("aria-live", "polite");
  root.replaceChildren(appShell({ outlet }));
  outletEl = document.getElementById("outlet");
}

function mountAuth(view) {
  currentMode = "auth";
  outletEl = null;
  root.replaceChildren(view);
}

async function boot() {
  initStore();

  // 1) Sessão vinda do sessionStorage (login real).
  const persisted = restoreSession();
  if (persisted) {
    setSession(persisted);
  }

  // 2) Modo dev: aplica perfil direto na store (bypass do login).
  //    Permite testar as áreas internas sem precisar logar manualmente.
  if (getState().dev.enabled && !getState().session) {
    const key = getState().dev.profile || "corretor_simples";
    const u = USUARIOS_MOCK[key] || USUARIOS_MOCK.corretor_simples;
    setSession(u);
  }

  // 3) Hash default por sessão.
  if (!location.hash) {
    location.hash = getState().session ? "#/inicio" : "#/entrar";
  }

  startRouter({
    onRender: (view, info) => {
      if (info?.isPublic) {
        mountAuth(view);
      } else {
        mountApp();
        outletEl.replaceChildren(view);
        outletEl.focus({ preventScroll: true });
      }
      window.scrollTo({ top: 0, behavior: "auto" });
    },
  });

  // Dev panel aparece sempre com ?dev=1, independente do layout.
  mountDevPanel();

  // Avisos globais
  mountOfflineBanner();
  if (getState().session) {
    mountPrivacyPrompt();
    mountInstallPrompt();
  }

  // Interceptador global de sessão expirada
  window.addEventListener("unhandledrejection", (e) => {
    const code = e.reason?.code;
    if (code === ERROR_CODES.SESSAO_EXPIRADA) {
      e.preventDefault();
      handleSessaoExpirada();
    }
  });

  // Carrega a contagem de notificações assim que houver sessão.
  if (getState().session) refreshNotifCount();

  let lastSessionId = getState().session?.id || null;
  subscribe((s) => {
    const nowId = s.session?.id || null;
    if (nowId !== lastSessionId) {
      lastSessionId = nowId;
      if (nowId) refreshNotifCount();
      else setNotificacoesNaoLidas(0);
    }
    if (!s.session && !isPublicHash(location.hash)) {
      location.hash = "#/entrar";
    }
  });
}

let handlingExpiracao = false;
function handleSessaoExpirada() {
  if (handlingExpiracao) return;
  handlingExpiracao = true;
  showError(ERROS.sessaoExpirada);
  clearSession();
  setTimeout(() => {
    location.hash = "#/entrar";
    handlingExpiracao = false;
  }, 100);
}

async function refreshNotifCount() {
  try {
    const n = await contarNaoLidas();
    setNotificacoesNaoLidas(n);
  } catch { /* ignora — contador fica zero */ }
}

function isPublicHash(h) {
  const p = (h || "").replace(/^#/, "").split("?")[0];
  return p === "/entrar" || p === "/esqueci-senha" || p === "/criar-senha";
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}

if (getState().dev.enabled) {
  window.__faj = { getState };
}
