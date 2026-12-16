import { el } from "../utils/dom.js";
import { icon } from "../ui/icons.js";
import { ERROS } from "../config/copy.js";

export function renderNotFound() {
  return el(
    "section",
    { class: "placeholder" },
    el(
      "div",
      { class: "placeholder-card" },
      el("div", { class: "placeholder-icon" }, icon("warning")),
      el("span", { class: "placeholder-tag" }, "404"),
      el("h1", { class: "placeholder-title" }, "Página não encontrada"),
      el("p", { class: "placeholder-text" }, ERROS.paginaNaoEncontrada),
      el("a", { class: "btn btn-primary btn-lg", href: "#/inicio" }, ERROS.voltarInicio)
    )
  );
}
