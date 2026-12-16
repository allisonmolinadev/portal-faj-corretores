/**
 * Dropdown de notificações no desktop (≥ 1024px).
 * Monta/desmonta um painel flutuante ancorado na topbar.
 */

import { el } from "../utils/dom.js";
import { notifList } from "./notif-list.js";
import { listar } from "../services/notificacoes.js";

let currentPanel = null;
let onDocClick = null;

export function isDesktopNotifPanel() {
  return window.matchMedia("(min-width: 1024px)").matches;
}

export function closeNotifPanel() {
  if (!currentPanel) return;
  currentPanel.remove();
  currentPanel = null;
  if (onDocClick) {
    document.removeEventListener("mousedown", onDocClick);
    document.removeEventListener("keydown", onEscape);
    onDocClick = null;
  }
}

function onEscape(e) {
  if (e.key === "Escape") closeNotifPanel();
}

export async function openNotifPanel(anchorEl) {
  if (currentPanel) { closeNotifPanel(); return; }

  const { node, refresh } = notifList({ onNavigate: closeNotifPanel });
  const panel = el("aside",
    { class: "notif-panel", role: "dialog", "aria-label": "Notificações" },
    node,
  );
  document.body.appendChild(panel);
  currentPanel = panel;

  onDocClick = (e) => {
    if (!panel.contains(e.target) && !anchorEl.contains(e.target)) closeNotifPanel();
  };
  document.addEventListener("mousedown", onDocClick);
  document.addEventListener("keydown", onEscape);

  try {
    const items = await listar();
    refresh(items);
  } catch {
    refresh([]);
  }
}
