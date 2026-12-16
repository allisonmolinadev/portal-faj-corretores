import { el } from "../utils/dom.js";
import { icon } from "./icons.js";
import { visibleMainNav } from "../config/navigation.js";
import { getState, subscribe } from "../state/store.js";
import { PROFILES } from "../config/constants.js";

export function sidebar() {
  const logo = el("img", {
    class: "sidebar-logo-img",
    alt: "Portal FAJ Corretores",
    src: "assets/brand/logo-branco.png",
    width: 140,
    height: 36,
  });

  const nav = el("ul", { class: "sidebar-nav", "aria-label": "Navegação principal" });
  const footerAvatar = el("span", { class: "sidebar-footer-avatar" }, "?");
  const footerNome = el("span", { class: "sidebar-footer-nome" }, "");
  const footerSub = el("span", { class: "sidebar-footer-sub" }, "");
  const footer = el("a", { class: "sidebar-footer", href: "#/perfil", "aria-label": "Meu perfil" },
    footerAvatar,
    el("div", { class: "sidebar-footer-labels" }, footerNome, footerSub),
  );

  const root = el(
    "aside",
    { class: "sidebar", "aria-label": "Barra lateral" },
    el("a", { class: "sidebar-logo", href: "#/inicio" }, logo),
    nav,
    footer,
  );

  function render() {
    const session = getState().session;
    if (!session) {
      nav.replaceChildren();
      footerAvatar.textContent = "?";
      footerNome.textContent = "";
      footerSub.textContent = "";
      return;
    }
    const items = visibleMainNav(session.perfil);
    nav.replaceChildren(
      ...items.map((item) =>
        el(
          "li",
          null,
          el(
            "a",
            {
              class: "sidebar-item",
              href: "#" + item.route,
              "data-nav-key": item.key,
              title: item.label,
            },
            icon(item.icon),
            el("span", { class: "sidebar-item-label" }, item.label)
          )
        )
      )
    );
    applyActiveState(nav);

    const displayName = session.perfil === PROFILES.IMOBILIARIA
      ? session.imobiliaria?.nome || session.nome
      : session.nome;
    footerAvatar.textContent = iniciais(displayName);
    footerNome.textContent = displayName;
    footerSub.textContent = session.imobiliaria?.nome || perfilLabel(session.perfil);
  }

  render();
  subscribe(render);
  window.addEventListener("hashchange", () => applyActiveState(nav));

  return root;
}

function applyActiveState(nav) {
  const hash = location.hash.replace(/^#/, "") || "/inicio";
  const current = topLevelKey(hash);
  nav.querySelectorAll(".sidebar-item").forEach((link) => {
    const key = link.getAttribute("data-nav-key");
    if (key === current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function topLevelKey(path) {
  if (path.startsWith("/gestao")) return "gestao";
  if (path.startsWith("/produtos")) return "produtos";
  if (path.startsWith("/agenda")) return "agenda";
  if (path.startsWith("/comunicados")) return "comunicados";
  return "inicio";
}

function iniciais(n) {
  if (!n) return "?";
  return n.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase() || "").join("");
}
function perfilLabel(p) {
  switch (p) {
    case PROFILES.ADMIN: return "Administrador geral";
    case PROFILES.GESTOR_COMERCIAL: return "Gestor comercial";
    case PROFILES.MARKETING: return "Marketing";
    default: return "";
  }
}
