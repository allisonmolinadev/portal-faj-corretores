/**
 * Tabela que vira cards no mobile.
 * columns: [{ key, label, render?(item) }]. A coluna "actions" é um slot.
 */

import { el } from "../utils/dom.js";
import { SISTEMA } from "../config/copy.js";

export function dataTable({ columns, rows, emptyMessage, actionsRenderer }) {
  if (!rows || rows.length === 0) {
    return el("div", { class: "data-table-wrap" },
      el("div", { class: "data-empty" }, emptyMessage || SISTEMA.nenhumItem),
    );
  }

  const head = el("thead", null,
    el("tr", null,
      ...columns.map((c) => el("th", { scope: "col" }, c.label)),
      actionsRenderer ? el("th", { scope: "col", class: "col-actions", "aria-label": "Ações" }, "") : null,
    ),
  );
  const body = el("tbody", null, ...rows.map((r) => renderRow(r, columns, actionsRenderer)));

  return el("div", { class: "data-table-wrap" },
    el("table", { class: "data-table" }, head, body),
  );
}

function renderRow(row, columns, actionsRenderer) {
  const cells = columns.map((c) => {
    const content = c.render ? c.render(row) : row[c.key];
    return el("td", { dataset: { label: c.label } }, content ?? "—");
  });
  if (actionsRenderer) {
    cells.push(el("td", { class: "row-actions", dataset: { label: "Ações" } }, actionsRenderer(row)));
  }
  return el("tr", null, ...cells);
}
