/** Tela 7 — Compromisso aberto. */

import { el } from "../utils/dom.js";
import { icon } from "../ui/icons.js";
import { AGENDA, SELOS, SISTEMA, mensagemErro } from "../config/copy.js";
import { formatDate } from "../utils/format.js";
import { downloadIcs } from "../utils/ics.js";
import { showError } from "../ui/toast.js";
import { ERROR_CODES } from "../config/constants.js";
import { renderNotFound } from "./not-found.js";
import * as svc from "../services/agenda.js";

const TIPO_LABEL = {
  treinamento: "Treinamento",
  plantao: "Plantão",
  lancamento: "Lançamento",
  evento: "Evento",
  prazo: "Prazo",
};

export function renderCompromisso(params) {
  const page = el("section", { class: "cp-detail" },
    el("div", { class: "skeleton skeleton-line", style: "width:40%" }),
    el("div", { class: "skeleton skeleton-text", style: "width:80%; height:36px; margin-top:12px" }),
    el("div", { class: "skeleton skeleton-line", style: "width:100%; margin-top:24px" }),
  );

  (async () => {
    try {
      const c = await svc.obter(params.id);
      renderInto(page, c);
    } catch (err) {
      if (err?.code === ERROR_CODES.NAO_ENCONTRADO) page.replaceChildren(renderNotFound());
      else showError(mensagemErro(err, SISTEMA.naoFoiPossivelAbrirDetalhe));
    }
  })();

  return page;
}

function renderInto(page, c) {
  const back = el("a", { href: "#/agenda", class: "com-detail-back" },
    icon("arrow_back"),
    el("span", null, "Voltar para " + AGENDA.titulo.toLowerCase()),
  );

  const head = el("div", { class: "cp-detail-head" },
    el("div", { class: "cp-detail-badges" },
      el("span", { class: "badge badge-primary" }, TIPO_LABEL[c.tipo] || c.tipo),
      c.convite ? el("span", { class: "badge badge-convite" }, SELOS.convite) : null,
    ),
    el("h1", { class: "cp-detail-titulo" }, c.titulo),
  );

  const grid = el("div", { class: "cp-detail-grid" },
    el("div", { class: "cp-detail-field" },
      el("span", { class: "cp-detail-label" }, "Quando"),
      el("span", { class: "cp-detail-valor" }, `${formatDate(c.data)} às ${c.hora}`),
    ),
    el("div", { class: "cp-detail-field" },
      el("span", { class: "cp-detail-label" }, "Onde"),
      el("span", { class: "cp-detail-valor" }, c.localOuLink || "—"),
    ),
  );

  const desc = c.descricao
    ? el("p", { class: "cp-detail-desc" }, c.descricao)
    : null;

  const btnIcs = el("button",
    { type: "button", class: "btn btn-primary" },
    icon("calendar"), AGENDA.adicionarCalendario,
  );
  btnIcs.addEventListener("click", () => {
    try {
      downloadIcs({ ...c, duracaoMinutos: 60 });
    } catch (err) {
      showError(SISTEMA.naoFoiPossivelGerarIcs);
    }
  });

  page.replaceChildren(back, head, grid, desc, btnIcs);
}
