/** Aviso "Adicionar à tela inicial" — só no mobile, não standalone, não dispensado. */

import { el } from "../utils/dom.js";
import { icon } from "./icons.js";
import { AVISO_ATALHO } from "../config/copy.js";
import { STORAGE_KEYS } from "../config/constants.js";
import { detectPlatform, isStandalone } from "../utils/device.js";

export function mountInstallPrompt() {
  if (shouldSkip()) return;

  const { isIOS } = detectPlatform();
  let expanded = false;

  const stepsNode = el("div", { class: "prompt-steps", hidden: true },
    el("div", null,
      el("div", { class: "prompt-step-label" }, isIOS ? "iOS" : "Android"),
      el("div", { class: "prompt-step-text" }, isIOS ? AVISO_ATALHO.passoIOS : AVISO_ATALHO.passoAndroid),
    ),
  );

  const comoBtn = el("button", { type: "button", class: "btn btn-primary btn-sm" }, AVISO_ATALHO.comoAdicionar);
  const naoBtn = el("button", { type: "button", class: "btn btn-ghost btn-sm" }, AVISO_ATALHO.agoraNao);

  const prompt = el("aside",
    { class: "prompt prompt-bottom", role: "dialog", "aria-label": AVISO_ATALHO.texto },
    el("div", { class: "prompt-head" },
      el("span", { class: "prompt-head-icon" }, icon("download")),
      el("div", null,
        el("div", { class: "prompt-title" }, AVISO_ATALHO.texto),
      ),
    ),
    stepsNode,
    el("div", { class: "prompt-actions" }, naoBtn, comoBtn),
  );

  comoBtn.addEventListener("click", () => {
    expanded = !expanded;
    stepsNode.hidden = !expanded;
    comoBtn.textContent = expanded ? "Fechar" : AVISO_ATALHO.comoAdicionar;
  });
  naoBtn.addEventListener("click", () => {
    try { localStorage.setItem(STORAGE_KEYS.avisoAtalhoDispensado, "1"); } catch {}
    prompt.remove();
  });

  document.body.appendChild(prompt);
}

function shouldSkip() {
  if (isStandalone()) return true;
  const { isMobile } = detectPlatform();
  if (!isMobile) return true;
  try { if (localStorage.getItem(STORAGE_KEYS.avisoAtalhoDispensado) === "1") return true; } catch {}
  return false;
}
