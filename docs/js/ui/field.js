/**
 * Campo de formulário reutilizável.
 * Devolve `{ node, input, setError, clearError, getValue }`.
 */

import { el } from "../utils/dom.js";
import { icon } from "./icons.js";

let autoId = 0;
const nextId = () => `field-${++autoId}`;

export function field({
  type = "text",
  label,
  name,
  placeholder,
  autocomplete,
  hint,
  required = false,
  value = "",
  inputmode,
  togglePassword = false,
}) {
  const id = nextId();

  const input = el("input", {
    id,
    name,
    type,
    class: "field-input",
    placeholder: placeholder || "",
    autocomplete,
    inputmode,
    required: required || null,
    value,
  });

  const hintId = hint ? `${id}-hint` : null;
  const errorId = `${id}-error`;

  const labelNode = label ? el("label", { class: "field-label", for: id }, label) : null;
  const hintNode  = hint ? el("p", { id: hintId, class: "field-hint" }, hint) : null;
  const errorNode = el("p", { id: errorId, class: "field-error", role: "alert", hidden: true });

  if (hintId) input.setAttribute("aria-describedby", hintId);

  let inputWrapper = input;

  if (togglePassword && type === "password") {
    const toggle = el(
      "button",
      {
        type: "button",
        class: "field-affix-btn",
        "aria-label": "Mostrar ou ocultar senha",
        "aria-pressed": "false",
      },
      icon("eye")
    );
    toggle.addEventListener("click", () => {
      const showing = input.type === "text";
      input.type = showing ? "password" : "text";
      toggle.setAttribute("aria-pressed", showing ? "false" : "true");
      toggle.replaceChildren(icon(showing ? "eye" : "eye-off"));
      input.focus();
    });
    inputWrapper = el("div", { class: "field-affix" }, input, toggle);
  }

  const node = el("div", { class: "field", "data-invalid": "false" },
    labelNode,
    inputWrapper,
    hintNode,
    errorNode,
  );

  function setError(message) {
    node.setAttribute("data-invalid", "true");
    errorNode.textContent = message;
    errorNode.hidden = false;
    const describedBy = [errorId, hintId].filter(Boolean).join(" ");
    input.setAttribute("aria-describedby", describedBy);
    input.setAttribute("aria-invalid", "true");
  }

  function clearError() {
    node.setAttribute("data-invalid", "false");
    errorNode.textContent = "";
    errorNode.hidden = true;
    input.removeAttribute("aria-invalid");
    if (hintId) input.setAttribute("aria-describedby", hintId);
    else input.removeAttribute("aria-describedby");
  }

  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true") clearError();
  });

  return {
    node,
    input,
    setError,
    clearError,
    getValue: () => input.value,
  };
}
