/** Painel de gestão — tela inicial com cards dos módulos. */

import { el } from "../../utils/dom.js";
import { icon } from "../../ui/icons.js";
import { gestaoTabs } from "../../ui/gestao-tabs.js";
import { visibleGestaoNav } from "../../config/navigation.js";
import { getState } from "../../state/store.js";
import { NAV } from "../../config/copy.js";

const PERM_LABEL = {
  sem_acesso: "Sem acesso",
  ver: "Somente leitura",
  editar: "Edição completa",
};

export function renderGestaoHome() {
  const session = getState().session;
  const items = visibleGestaoNav(session?.permissions || {});

  const cards = items.map((it) => {
    const perm = session.permissions?.[it.modulo] || "sem_acesso";
    return el("a", { class: "gestao-card", href: "#" + it.route },
      el("div", { class: "gestao-card-head" },
        el("div", { class: "gestao-card-icon" }, icon(it.icon)),
        el("div", null,
          el("div", { class: "gestao-card-title" }, it.label),
          el("div", { class: "gestao-card-perm" }, PERM_LABEL[perm] || perm),
        ),
      ),
    );
  });

  return el("section", { class: "gestao" },
    gestaoTabs(),
    el("div", { class: "page-header" },
      el("h1", { class: "page-title" }, NAV.gestao),
      el("p", { class: "page-sub" }, "Administre empreendimentos, materiais, comunicados, agenda, imobiliárias, equipe e acompanhe o uso do portal."),
    ),
    el("div", { class: "gestao-grid" }, ...cards),
  );
}
