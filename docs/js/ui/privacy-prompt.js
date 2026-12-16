/** Aviso de privacidade — primeiro acesso, modal centralizado. */

import { el } from "../utils/dom.js";
import { icon } from "./icons.js";
import { PRIVACIDADE } from "../config/copy.js";
import { STORAGE_KEYS } from "../config/constants.js";
import { getState } from "../state/store.js";

export function mountPrivacyPrompt() {
  if (shouldSkip()) return;

  const entendi = el("button", { type: "button", class: "btn btn-primary btn-block" }, PRIVACIDADE.entendi);
  const modal = el("div", { class: "prompt-center", role: "dialog", "aria-modal": "true", "aria-labelledby": "priv-title" },
    el("aside", { class: "prompt" },
      el("div", { class: "prompt-head" },
        el("span", { class: "prompt-head-icon" }, icon("shield")),
        el("div", null,
          el("div", { id: "priv-title", class: "prompt-title" }, PRIVACIDADE.titulo),
        ),
      ),
      el("p", { class: "prompt-text" }, PRIVACIDADE.texto),
      el("div", { class: "prompt-actions", style: "justify-content:space-between;align-items:center" },
        el("a", { class: "auth-link", href: "#/perfil", style: "font-size:var(--text-sm)" }, PRIVACIDADE.linkAviso),
        entendi,
      ),
    ),
  );

  entendi.addEventListener("click", () => {
    try { localStorage.setItem(STORAGE_KEYS.avisoPrivacidadeAceito, "1"); } catch {}
    modal.remove();
  });

  document.body.appendChild(modal);
  setTimeout(() => entendi.focus(), 0);
}

function shouldSkip() {
  const s = getState();
  if (s.dev.enabled && s.dev.scenario === "primeiro_acesso") return false;
  try { if (localStorage.getItem(STORAGE_KEYS.avisoPrivacidadeAceito) === "1") return true; } catch {}
  // Só mostra se já há sessão (não polui a tela de login)
  return !s.session;
}
