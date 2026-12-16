/** Toasts com `aria-live` para avisos curtos. */

import { el } from "../utils/dom.js";

let region;

function ensureRegion() {
  if (region) return region;
  region = el("div", { class: "toast-region", "aria-live": "polite", "aria-atomic": "false" });
  document.body.appendChild(region);
  return region;
}

export function toast(message, { variant = "info", timeout = 3500 } = {}) {
  const root = ensureRegion();
  const node = el("div", { class: `toast toast-${variant}`, role: "status" }, message);
  root.appendChild(node);
  setTimeout(() => {
    node.classList.add("toast-leaving");
    setTimeout(() => node.remove(), 200);
  }, timeout);
}

export const showToast = toast;
export const showError = (msg) => toast(msg, { variant: "error", timeout: 4500 });
export const showSuccess = (msg) => toast(msg, { variant: "success" });
