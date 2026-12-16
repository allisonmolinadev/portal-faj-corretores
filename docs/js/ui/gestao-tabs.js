/** Barra de navegação dos módulos do painel. Filtra pela permissão. */

import { el } from "../utils/dom.js";
import { icon } from "./icons.js";
import { getState } from "../state/store.js";
import { visibleGestaoNav } from "../config/navigation.js";

export function gestaoTabs() {
  const session = getState().session;
  const items = visibleGestaoNav(session?.permissions || {});
  const path = location.hash.replace(/^#/, "").split("?")[0];

  return el("div", { class: "gestao-tabs" },
    el("nav", { class: "gestao-tabs-inner", "aria-label": "Navegação do painel" },
      ...items.map((it) =>
        el("a",
          {
            class: "gestao-tab",
            href: "#" + it.route,
            "aria-current": path === it.route || path.startsWith(it.route + "/") ? "page" : null,
          },
          icon(it.icon),
          el("span", null, it.label),
        ),
      ),
    ),
  );
}
