/** Modal de confirmação acessível com foco preso e fechamento por Esc. */

import { el } from "../utils/dom.js";
import { icon } from "./icons.js";
import { SISTEMA } from "../config/copy.js";

/**
 * Mostra um modal e devolve Promise<boolean>.
 * resolve(true) no botão primário, resolve(false) no secundário/Esc/overlay.
 */
export function confirmDialog({ title, message, confirmLabel = "Confirmar", cancelLabel = SISTEMA.cancelar, variant = "danger" }) {
  return new Promise((resolve) => {
    const overlay = el("div", { class: "modal-overlay", "aria-hidden": "true" });
    const cancelBtn = el("button", { type: "button", class: "btn btn-secondary" }, cancelLabel);
    const confirmBtn = el("button", {
      type: "button",
      class: `btn btn-${variant === "danger" ? "danger" : "primary"}`,
      autofocus: true,
    }, confirmLabel);

    const dialog = el("div",
      { class: "modal-dialog", role: "dialog", "aria-modal": "true", "aria-labelledby": "cd-title" },
      el("div", { class: "modal-header" },
        el("h2", { id: "cd-title", class: "modal-title" }, title),
        el("button", { type: "button", class: "btn-icon", "aria-label": "Fechar" }, icon("close")),
      ),
      el("div", { class: "modal-body" }, el("p", null, message)),
      el("div", { class: "modal-footer" }, cancelBtn, confirmBtn),
    );
    const wrap = el("div", { class: "modal" }, dialog);
    document.body.append(overlay, wrap);

    const focusables = () => dialog.querySelectorAll('button:not([disabled]), a[href], input:not([disabled])');
    const close = (result) => {
      overlay.remove();
      wrap.remove();
      document.removeEventListener("keydown", onKey);
      resolve(result);
    };
    function onKey(e) {
      if (e.key === "Escape") { close(false); return; }
      if (e.key === "Tab") {
        const list = [...focusables()];
        if (list.length === 0) return;
        const first = list[0]; const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener("keydown", onKey);

    dialog.querySelector(".modal-header .btn-icon").addEventListener("click", () => close(false));
    cancelBtn.addEventListener("click", () => close(false));
    confirmBtn.addEventListener("click", () => close(true));
    overlay.addEventListener("click", () => close(false));

    setTimeout(() => confirmBtn.focus(), 0);
  });
}
