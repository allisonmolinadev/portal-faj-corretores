import { el } from "../utils/dom.js";
import { icon } from "../ui/icons.js";
import { PLACEHOLDER } from "../config/copy.js";

/** Placeholder usado nas telas que ainda não foram implementadas. */
export function renderPlaceholder({ titulo, fase }) {
  return el(
    "section",
    { class: "placeholder" },
    el(
      "div",
      { class: "placeholder-card" },
      el("div", { class: "placeholder-icon" }, icon("info")),
      el("span", { class: "placeholder-tag" }, PLACEHOLDER.tag),
      el("h1", { class: "placeholder-title" }, titulo),
      el("p", { class: "placeholder-text" }, PLACEHOLDER.texto(fase))
    )
  );
}
