/** Card de empreendimento no estilo CRM: capa + gradiente + selo + meta. */

import { el } from "../utils/dom.js";
import { nomeLinha } from "../mock/linhas.js";
import { SELOS, PRODUTOS } from "../config/copy.js";

/**
 * @param {object} emp   Empreendimento
 * @param {object} opts
 *   - atualizadoRecentemente: boolean → selo "Atualizado" no canto
 *   - showLocation: boolean → inclui "Bairro, cidade" na meta
 *   - showAction: boolean → mostra "Ver materiais ›" no rodapé
 */
export function empreendimentoCard(emp, {
  atualizadoRecentemente = false,
  showLocation = false,
  showAction = false,
} = {}) {
  const tag = atualizadoRecentemente
    ? el("span", { class: "badge badge-atualizado card-media-tag" }, SELOS.atualizado)
    : null;

  const metaParts = [nomeLinha(emp.linhaId)];
  if (showLocation) metaParts.push(`${emp.bairro}, ${emp.cidade}`);
  if (emp.etapaAtual) metaParts.push(emp.etapaAtual);
  const metaText = metaParts.filter(Boolean).join(" · ");

  const body = el("div", { class: "card-media-body" },
    el("div", { class: "card-media-title" }, emp.nome),
    el("div", { class: "card-media-meta" }, metaText),
    showAction ? el("div", { class: "card-media-cta" }, `${PRODUTOS.verMateriais} ›`) : null,
  );

  return el(
    "a",
    {
      href: `#/produtos/${emp.id}`,
      class: "card-media",
      "aria-label": `${emp.nome}. ${metaText}`,
    },
    el("img", { src: emp.capa, alt: "", loading: "lazy" }),
    tag,
    body,
  );
}
