/** Layout dividido para telas de autenticação. */

import { el } from "../utils/dom.js";
import { APP, LOGIN } from "../config/copy.js";
import { getState, subscribe } from "../state/store.js";

export function authLayout({ body, footer } = {}) {
  const logo = el("img", {
    class: "auth-brand-img",
    alt: APP.nome,
    width: 160,
    height: 40,
  });
  updateLogo(logo);
  subscribe(() => updateLogo(logo));

  const formSide = el("div", { class: "auth-form-side" },
    el("div", { class: "auth-content" },
      el("div", { class: "auth-brand" }, logo),
      body,
      footer || null,
    ),
  );

  const brandSide = el("aside", { class: "auth-brand-side", "aria-hidden": "true" },
    el("div", { class: "auth-brand-content" },
      el("div", null,
        el("div", { class: "auth-brand-eyebrow" }, APP.nome),
        el("h2", { class: "auth-brand-title" }, "Materiais, comunicados e agenda da FAJ."),
        el("p", { class: "auth-brand-text" }, LOGIN.subtitulo),
      ),
      el("p", { class: "auth-brand-text", style: "opacity:0.55" }, "FAJ Empreendimentos"),
    ),
  );

  return el("section", { class: "auth" }, formSide, brandSide);
}

function updateLogo(img) {
  const theme = getState().effectiveTheme || "light";
  img.src = theme === "dark"
    ? "assets/brand/logo-branco.png"
    : "assets/brand/logo-azul.png";
}
