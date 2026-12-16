/** Tela 7 — Agenda (lista + calendário no desktop). */

import { el } from "../utils/dom.js";
import { icon } from "../ui/icons.js";
import { AGENDA, SELOS } from "../config/copy.js";
import { formatDate, formatMonthYear, today } from "../utils/format.js";
import * as svc from "../services/agenda.js";

const TIPO_LABEL = {
  treinamento: "Treinamento",
  plantao: "Plantão",
  lancamento: "Lançamento",
  evento: "Evento",
  prazo: "Prazo",
};

export function renderAgenda() {
  const filtros = el("div", { class: "chip-row", role: "tablist", "aria-label": "Filtro por tipo" });
  AGENDA.filtros.forEach((f, idx) => {
    filtros.appendChild(el("button",
      { type: "button", class: "chip", "aria-pressed": idx === 0 ? "true" : "false", dataset: { tipo: f } }, f,
    ));
  });

  const lista = el("div", { class: "agenda-lista" }, ...skeletonGrupos(3));
  const cal = el("aside", { class: "ag-cal", "aria-label": "Calendário mensal" });

  const page = el("section", { class: "agenda" },
    el("div", { class: "page-header" },
      el("h1", { class: "page-title" }, AGENDA.titulo),
      el("p", { class: "page-sub" }, AGENDA.subtitulo),
    ),
    el("div", { class: "agenda-controles" }, filtros),
    el("div", { class: "agenda-layout" }, lista, cal),
  );

  const state = { tipo: "todos", periodo: "futuros", itens: [], cursor: cursorAtual(), diaSelecionado: null };

  async function refresh() {
    lista.replaceChildren(...skeletonGrupos(3));
    try {
      const itens = await svc.listar({ tipo: state.tipo, periodo: state.periodo });
      state.itens = itens;
      renderLista();
      renderCalendario();
    } catch {
      lista.replaceChildren(estadoVazio(AGENDA.vazio));
    }
  }

  function renderLista() {
    const itens = state.itens.filter((c) => !state.diaSelecionado || c.data === state.diaSelecionado);
    if (itens.length === 0) {
      lista.replaceChildren(estadoVazio(AGENDA.vazio));
      return;
    }
    const grupos = agruparPorData(itens);
    lista.replaceChildren(...grupos.map(([data, bucket]) =>
      el("section", { class: "agenda-grupo" },
        el("div", { class: "agenda-grupo-data" }, formatDate(data)),
        ...bucket.map(agItem),
      ),
    ));
  }

  function renderCalendario() {
    const { year, month } = state.cursor;
    const diasComEvento = new Set(state.itens.map((c) => c.data));

    const head = el("div", { class: "ag-cal-head" },
      el("span", { class: "ag-cal-titulo" }, formatMonthYear(new Date(year, month, 1))),
      el("div", { class: "ag-cal-nav" },
        el("button", { type: "button", "aria-label": "Mês anterior", onclick: () => { state.cursor = prevMonth(state.cursor); renderCalendario(); } }, icon("arrow_back")),
        el("button", { type: "button", "aria-label": "Mês seguinte", onclick: () => { state.cursor = nextMonth(state.cursor); renderCalendario(); } }, el("span", { style: "transform: rotate(180deg); display:inline-flex" }, icon("arrow_back"))),
      ),
    );

    const grid = el("div", { class: "ag-cal-grid" });
    ["D","S","T","Q","Q","S","S"].forEach((w) => grid.appendChild(el("span", { class: "ag-cal-wd" }, w)));

    const firstDay = new Date(year, month, 1).getDay(); // 0=Dom
    const lastDate = new Date(year, month + 1, 0).getDate();
    const hojeStr = today().toISOString().slice(0, 10);

    for (let i = 0; i < firstDay; i++) grid.appendChild(el("span", { class: "ag-cal-day is-empty" }, ""));
    for (let d = 1; d <= lastDate; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const classes = ["ag-cal-day"];
      if (iso === hojeStr) classes.push("is-today");
      if (diasComEvento.has(iso)) classes.push("has-event");
      if (state.diaSelecionado === iso) classes.push("is-selected");
      const btn = el("button",
        { type: "button", class: classes.join(" "), dataset: { data: iso } },
        String(d),
      );
      btn.addEventListener("click", () => {
        state.diaSelecionado = state.diaSelecionado === iso ? null : iso;
        renderCalendario();
        renderLista();
      });
      grid.appendChild(btn);
    }

    cal.replaceChildren(head, grid);
  }

  filtros.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    const t = chip.dataset.tipo;
    state.tipo = t === "Todos" ? "todos" : t;
    state.diaSelecionado = null;
    [...filtros.querySelectorAll(".chip")].forEach((c) =>
      c.setAttribute("aria-pressed", c.dataset.tipo === t ? "true" : "false"));
    refresh();
  });

  refresh();
  return page;
}

// ---------- helpers ----------

function agItem(c) {
  const meta = `${c.hora} · ${c.localOuLink || ""}`.trim();
  return el("a",
    { href: `#/agenda/${c.id}`, class: "ag-item" },
    el("div", { class: "ag-item-head" },
      el("span", { class: "ag-item-tipo" }, TIPO_LABEL[c.tipo] || c.tipo),
      c.convite ? el("span", { class: "badge badge-convite" }, SELOS.convite) : null,
    ),
    el("div", { class: "ag-item-titulo" }, c.titulo),
    el("div", { class: "ag-item-meta" }, meta),
  );
}

function agruparPorData(itens) {
  const map = new Map();
  for (const c of itens) {
    const arr = map.get(c.data) || [];
    arr.push(c);
    map.set(c.data, arr);
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
}

function cursorAtual() {
  const d = today();
  return { year: d.getFullYear(), month: d.getMonth() };
}
function prevMonth(c) {
  const d = new Date(c.year, c.month - 1, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}
function nextMonth(c) {
  const d = new Date(c.year, c.month + 1, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

function estadoVazio(msg) {
  return el("div", { class: "empty" },
    el("div", { class: "empty-icon" }, icon("calendar")),
    el("p", { class: "empty-text" }, msg),
  );
}

function skeletonGrupos(n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push(el("div", { class: "agenda-grupo" },
      el("div", { class: "skeleton skeleton-line", style: "width:30%" }),
      el("div", { class: "ag-item" },
        el("div", { class: "skeleton skeleton-line", style: "width:20%" }),
        el("div", { class: "skeleton skeleton-text", style: "width:80%" }),
        el("div", { class: "skeleton skeleton-line", style: "width:50%" }),
      ),
    ));
  }
  return out;
}
