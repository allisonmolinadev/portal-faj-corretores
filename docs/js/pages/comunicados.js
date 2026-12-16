/** Tela 6 — Comunicados (lista). */

import { el } from "../utils/dom.js";
import { icon } from "../ui/icons.js";
import { COMUNICADOS, SELOS } from "../config/copy.js";
import { formatDate } from "../utils/format.js";
import * as svc from "../services/comunicados.js";

export function renderComunicados() {
  const filtros = el("div", { class: "chip-row", role: "tablist", "aria-label": "Filtro por categoria" });
  COMUNICADOS.filtros.forEach((f, idx) => {
    filtros.appendChild(el("button",
      {
        type: "button",
        class: "chip",
        "aria-pressed": idx === 0 ? "true" : "false",
        dataset: { cat: f },
      }, f));
  });

  const toggleLabel = el("label", { class: "chip chip-toggle" },
    el("input", { type: "checkbox", class: "sr-only", "data-role": "soNaoLidos" }),
    COMUNICADOS.soNaoLidos,
  );
  const toggleWrap = el("div", { class: "comunicados-toggle-wrapper" }, toggleLabel);

  const list = el("div", { class: "coms-list" }, ...skeletons(4));

  const page = el("section", { class: "comunicados" },
    el("div", { class: "page-header" },
      el("h1", { class: "page-title" }, COMUNICADOS.titulo),
      el("p", { class: "page-sub" }, COMUNICADOS.subtitulo),
    ),
    el("div", { class: "comunicados-controles" }, filtros, toggleWrap),
    list,
  );

  const state = { categoria: "todos", soNaoLidos: false };

  async function refresh() {
    list.replaceChildren(...skeletons(4));
    try {
      const items = await svc.listar({ categoria: state.categoria, soNaoLidos: state.soNaoLidos });
      if (items.length === 0) {
        list.replaceChildren(estadoVazio(COMUNICADOS.vazio));
        return;
      }
      list.replaceChildren(...items.map(comItem));
    } catch {
      list.replaceChildren(estadoVazio(COMUNICADOS.vazio));
    }
  }

  filtros.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    const cat = chip.dataset.cat;
    state.categoria = cat === "Todos" ? "todos" : cat;
    [...filtros.querySelectorAll(".chip")].forEach((c) =>
      c.setAttribute("aria-pressed", c.dataset.cat === cat ? "true" : "false"));
    refresh();
  });

  toggleLabel.addEventListener("click", (e) => {
    const cb = toggleLabel.querySelector('[data-role="soNaoLidos"]');
    // Impede double-toggle
    setTimeout(() => {
      state.soNaoLidos = cb.checked;
      toggleLabel.classList.toggle("is-active", cb.checked);
      refresh();
    }, 0);
  });

  refresh();
  return page;
}

function comItem(c) {
  const importante = c.importancia !== "normal";
  const unread = !c.abertoEm;
  const primeiraLinha = (c.texto || "").split(/\n/)[0];

  return el("a",
    {
      href: `#/comunicados/${c.id}`,
      class: "com-item" + (unread ? " is-unread" : ""),
    },
    el("div", { class: "com-item-head" },
      importante ? el("span", { class: "badge badge-importante" }, SELOS.importante) : null,
      el("span", { class: "com-item-meta" }, c.categoria, " · ", formatDate(c.publishedAt)),
    ),
    el("div", { class: "com-item-title" }, c.titulo),
    el("p", { class: "com-item-excerpt" }, primeiraLinha),
  );
}

function skeletons(n) {
  const arr = [];
  for (let i = 0; i < n; i++) {
    arr.push(el("div", { class: "com-item", "aria-hidden": "true" },
      el("div", { class: "skeleton skeleton-line", style: "width:30%" }),
      el("div", { class: "skeleton skeleton-text", style: "width:70%" }),
      el("div", { class: "skeleton skeleton-line", style: "width:50%" }),
    ));
  }
  return arr;
}

function estadoVazio(msg) {
  return el("div", { class: "empty" },
    el("div", { class: "empty-icon" }, icon("bell-plus")),
    el("p", { class: "empty-text" }, msg),
  );
}
