/** Tela 3 — Notificações (tela cheia). */

import { el } from "../utils/dom.js";
import { notifList } from "../ui/notif-list.js";
import { listar } from "../services/notificacoes.js";

export function renderNotificacoes() {
  const { node, refresh } = notifList({});
  const page = el("section", { class: "page" }, node);
  (async () => {
    try {
      const items = await listar();
      refresh(items);
    } catch {
      refresh([]);
    }
  })();
  return page;
}
