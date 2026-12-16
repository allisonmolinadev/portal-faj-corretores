/** Tela 6 — Comunicado aberto (detalhe). */

import { el } from "../utils/dom.js";
import { icon } from "../ui/icons.js";
import { COMUNICADOS, SELOS, ERROS, SISTEMA, mensagemErro } from "../config/copy.js";
import { formatDate } from "../utils/format.js";
import { showError } from "../ui/toast.js";
import { ERROR_CODES } from "../config/constants.js";
import { renderNotFound } from "./not-found.js";
import * as svc from "../services/comunicados.js";

export function renderComunicado(params) {
  const page = el("section", { class: "com-detail" },
    el("div", { class: "skeleton skeleton-line", style: "width:35%" }),
    el("div", { class: "skeleton skeleton-text", style: "width:80%; height:32px; margin-top:16px" }),
    el("div", { class: "skeleton skeleton-line", style: "width:100%; margin-top:24px" }),
    el("div", { class: "skeleton skeleton-line", style: "width:95%" }),
    el("div", { class: "skeleton skeleton-line", style: "width:88%" }),
  );

  (async () => {
    try {
      const c = await svc.obter(params.id);
      renderInto(page, c);
    } catch (err) {
      if (err?.code === ERROR_CODES.NAO_ENCONTRADO) {
        page.replaceChildren(renderNotFound());
      } else {
        showError(mensagemErro(err, SISTEMA.naoFoiPossivelAbrirDetalhe));
      }
    }
  })();

  return page;
}

function renderInto(page, c) {
  const importante = c.importancia !== "normal";
  const critico = c.importancia === "critico";

  const back = el("a", { href: "#/comunicados", class: "com-detail-back" },
    icon("arrow_back"),
    el("span", null, "Voltar para " + COMUNICADOS.titulo.toLowerCase()),
  );

  const head = el("div", { class: "com-detail-head" },
    el("div", { class: "com-detail-head-meta" },
      importante ? el("span", { class: "badge badge-importante" }, SELOS.importante) : null,
      el("span", null, c.categoria),
      el("span", null, "·"),
      el("span", null, formatDate(c.publishedAt)),
    ),
    el("h1", { class: "com-detail-titulo" }, c.titulo),
  );

  const texto = el("p", { class: "com-detail-texto" }, c.texto);

  const anexo = c.anexo
    ? el("div", { class: "com-detail-anexo" },
        el("div", { style: "display:flex;gap:12px;align-items:center;min-width:0" },
          icon("folder"),
          el("span", { style: "overflow:hidden;text-overflow:ellipsis;white-space:nowrap" }, "Arquivo anexo"),
        ),
        el("button",
          { type: "button", class: "btn btn-secondary btn-sm", onclick: () => alert("Download de anexo: simulação. Backend entregará o arquivo via endpoint seguro.") },
          icon("download"), COMUNICADOS.baixarAnexo,
        ),
      )
    : null;

  // Confirmação de leitura (apenas para críticos).
  let confirmacaoNode = null;
  let ctaBar = null;

  if (critico) {
    if (c.confirmadoEm) {
      confirmacaoNode = el("div", { class: "com-detail-confirmacao", role: "status" },
        icon("check"), el("span", null, COMUNICADOS.confirmadoEm(formatDate(c.confirmadoEm))),
      );
    } else {
      const btn = el("button",
        { type: "button", class: "btn btn-primary btn-lg" },
        icon("check"), COMUNICADOS.liEntendi,
      );
      ctaBar = el("div", { class: "com-detail-cta-bar" }, btn);
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        const original = btn.textContent;
        btn.replaceChildren(document.createTextNode("Confirmando..."));
        try {
          const { confirmadoEm } = await svc.confirmarLeitura(c.id);
          const confNode = el("div", { class: "com-detail-confirmacao", role: "status" },
            icon("check"), el("span", null, COMUNICADOS.confirmadoEm(formatDate(confirmadoEm))),
          );
          ctaBar.replaceWith(confNode);
        } catch (err) {
          btn.disabled = false;
          btn.replaceChildren(icon("check"), document.createTextNode(" " + original));
          showError(err?.message || ERROS.semInternet);
        }
      });
    }
  }

  page.replaceChildren(back, head, texto, anexo, confirmacaoNode, ctaBar);
}
