/** Barra com busca em tempo real + botão primário (ex.: "Novo"). */

import { el } from "../utils/dom.js";
import { icon } from "./icons.js";

export function toolbar({ searchPlaceholder, onSearch, primaryLabel, primaryHref, onPrimary, canEdit = true }) {
  const search = el("div", { class: "search-field toolbar-search" },
    el("span", { class: "search-icon" }, icon("search")),
    el("input", {
      type: "search",
      class: "field-input",
      placeholder: searchPlaceholder || "Buscar",
      "aria-label": searchPlaceholder || "Buscar",
      autocomplete: "off",
    }),
  );

  let timer;
  search.querySelector("input").addEventListener("input", (e) => {
    const v = e.target.value;
    clearTimeout(timer);
    timer = setTimeout(() => onSearch?.(v), 180);
  });

  const primary = canEdit && primaryLabel
    ? primaryHref
      ? el("a", { class: "btn btn-primary", href: primaryHref }, icon("check"), primaryLabel)
      : el("button", { type: "button", class: "btn btn-primary", onclick: onPrimary }, icon("check"), primaryLabel)
    : null;

  return el("div", { class: "toolbar" },
    search,
    primary,
  );
}
