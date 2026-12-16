/** Linhas compactas usadas no Início e em outras listas curtas. */

import { el } from "../utils/dom.js";
import { formatDate } from "../utils/format.js";
import { SELOS, INICIO, EMPREENDIMENTO, ERROS } from "../config/copy.js";
import { icon } from "./icons.js";
import { baixarENomear } from "../services/materiais.js";
import { showError, showSuccess } from "./toast.js";
import { ERROR_CODES } from "../config/constants.js";

const CAT_LABEL = {
  book: "Book",
  fotos: "Fotos de obra",
  tres_d: "3D",
  posts: "Posts e criativos",
  videos: "Vídeos",
};

const TIPO_LABEL = {
  treinamento: "Treinamento",
  plantao: "Plantão",
  lancamento: "Lançamento",
  evento: "Evento",
  prazo: "Prazo",
};

/** Comunicado (uma linha). */
export function comunicadoItem(c) {
  const importante = c.importancia !== "normal";
  return el("a",
    { href: `#/comunicados/${c.id}`, class: "list-item list-item-link" },
    el("div", { class: "list-item-head" },
      importante ? el("span", { class: "badge badge-importante" }, SELOS.importante) : null,
      el("span", { class: "list-item-date" }, formatDate(c.publishedAt)),
    ),
    el("div", { class: "list-item-title" }, c.titulo),
    el("div", { class: "list-item-meta" }, c.categoria),
  );
}

/** Compromisso (uma linha). */
export function compromissoItem(c) {
  const quando = `${formatDate(c.data)} às ${c.hora}`;
  return el("a",
    { href: `#/agenda/${c.id}`, class: "list-item list-item-link" },
    el("div", { class: "list-item-head" },
      el("span", { class: "list-item-tipo" }, TIPO_LABEL[c.tipo] || c.tipo),
      c.convite ? el("span", { class: "badge badge-convite" }, SELOS.convite) : null,
    ),
    el("div", { class: "list-item-title" }, c.titulo),
    el("div", { class: "list-item-meta" }, quando),
  );
}

/** Material atualizado (uma linha com botão Baixar). */
export function materialAtualizadoItem({ material, categoria, empreendimento }) {
  const btn = el("button",
    { type: "button", class: "btn btn-secondary btn-sm", "data-action": "baixar" },
    icon("download"), INICIO.baixar,
  );

  async function onDownload() {
    if (btn.disabled) return;
    btn.disabled = true;
    const original = btn.textContent;
    btn.replaceChildren(document.createTextNode(EMPREENDIMENTO.baixando));
    try {
      await baixarENomear(material.id);
      showSuccess(EMPREENDIMENTO.downloadConcluido);
    } catch (err) {
      if (err?.code === ERROR_CODES.DOWNLOAD_FALHOU) showError(ERROS.downloadFalhou);
      else showError(err?.message || ERROS.downloadFalhou);
    } finally {
      btn.disabled = false;
      btn.replaceChildren(icon("download"), document.createTextNode(" " + original));
    }
  }
  btn.addEventListener("click", onDownload);

  const titulo = `${CAT_LABEL[categoria?.id] || categoria?.nome || "Material"} do ${empreendimento.nome}`;

  return el("div",
    { class: "list-item list-item-row" },
    el("div", { class: "list-item-body" },
      el("div", { class: "list-item-title" }, titulo),
      el("div", { class: "list-item-meta" }, INICIO.atualizadoEm(formatDate(material.updatedAt))),
    ),
    btn,
  );
}

/** Esqueleto de linha para o skeleton loading. */
export function listItemSkeleton() {
  return el("div", { class: "list-item" },
    el("div", { class: "skeleton skeleton-line", style: "width:35%" }),
    el("div", { class: "skeleton skeleton-text", style: "width:80%" }),
    el("div", { class: "skeleton skeleton-line", style: "width:25%" }),
  );
}
