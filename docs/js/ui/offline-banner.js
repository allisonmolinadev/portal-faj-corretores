/** Banner "Sem conexão" no topo da tela. Observa eventos online/offline. */

import { el } from "../utils/dom.js";
import { icon } from "./icons.js";
import { ERROS } from "../config/copy.js";
import { subscribe, getState } from "../state/store.js";

let node = null;

export function mountOfflineBanner() {
  function sync() {
    const online = getState().online;
    if (online) {
      if (node) { node.remove(); node = null; }
    } else {
      if (!node) {
        node = el("div", { class: "offline-banner", role: "status", "aria-live": "polite" },
          icon("warning"),
          el("span", null, ERROS.bannerOffline),
        );
        document.body.appendChild(node);
      }
    }
  }
  subscribe(sync);
  sync();
}
