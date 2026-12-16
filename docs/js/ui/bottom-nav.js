import { el } from "../utils/dom.js";
import { icon } from "./icons.js";
import { visibleMainNav, BOTTOM_NAV_KEYS } from "../config/navigation.js";
import { getState, subscribe } from "../state/store.js";

export function bottomNav() {
  const nav = el("nav", { class: "bottom-nav", "aria-label": "Navegação principal" });

  function render() {
    const session = getState().session;
    if (!session) {
      nav.replaceChildren();
      return;
    }
    const items = visibleMainNav(session.perfil).filter((i) => BOTTOM_NAV_KEYS.includes(i.key));
    nav.replaceChildren(
      ...items.map((item) =>
        el(
          "a",
          {
            class: "bottom-nav-item",
            href: "#" + item.route,
            "data-nav-key": item.key,
            "aria-label": item.label,
          },
          icon(item.icon),
          el("span", { class: "bottom-nav-label" }, item.label)
        )
      )
    );
    applyActiveState(nav);
  }

  render();
  subscribe(render);
  window.addEventListener("hashchange", () => applyActiveState(nav));

  return nav;
}

function applyActiveState(nav) {
  const hash = location.hash.replace(/^#/, "") || "/inicio";
  const current = topLevelKey(hash);
  nav.querySelectorAll(".bottom-nav-item").forEach((link) => {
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
