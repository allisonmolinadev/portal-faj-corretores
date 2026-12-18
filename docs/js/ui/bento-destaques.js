/**
 * Bento Grid de 3 banners com destaques no Início.
 *   - Grande:   empreendimento em destaque (imagem de capa, nome, linha)
 *   - Pequeno 1 (topo): comunicado importante (card azul sólido)
 *   - Pequeno 2 (base): próximo compromisso da agenda
 *
 * Reutiliza dados existentes. Textos vêm de copy.js (PDF). Os eyebrows dos
 * cards são rótulos auxiliares de interface (`INICIO.bento`) — propostas a
 * validar com produto.
 */

import { el } from "../utils/dom.js";
import { icon } from "./icons.js";
import { nomeLinha } from "../mock/linhas.js";
import { formatDate, formatLocal } from "../utils/format.js";
import { PRODUTOS, SELOS, EMPREENDIMENTO, INICIO, AGENDA, COMUNICADOS } from "../config/copy.js";

const TIPO_LABEL = {
  treinamento: "Treinamento",
  plantao: "Plantão",
  lancamento: "Lançamento",
  evento: "Evento",
  prazo: "Prazo",
};

/**
 * @param {object} props
 * @param {object} props.empreendimento Empreendimento em destaque (obrigatório)
 * @param {Set}    props.idsAtualizados ids com selo "Atualizado"
 * @param {object} [props.comunicado]   Comunicado importante para o card do topo
 * @param {object} [props.compromisso]  Próximo compromisso para o card da base
 */
export function bentoDestaques({ empreendimento, idsAtualizados, comunicado, compromisso }) {
  if (!empreendimento) return null;

  const cards = [
    bentoEmpreendimento(empreendimento, idsAtualizados?.has(empreendimento.id)),
    comunicado ? bentoComunicado(comunicado) : bentoPlaceholderSmall("comunicado", INICIO.vazioComunicados),
    compromisso ? bentoCompromisso(compromisso) : bentoPlaceholderSmall("agenda", INICIO.vazioAgenda),
  ];

  return el("section", { class: "bento", "aria-label": "Destaques" }, ...cards);
}

export function bentoSkeleton() {
  return el("section", { class: "bento", "aria-hidden": "true" },
    el("div", { class: "skeleton bento-skeleton bento-big" }),
    el("div", { class: "skeleton bento-skeleton" }),
    el("div", { class: "skeleton bento-skeleton" }),
  );
}

/** Escolhe o empreendimento em destaque: 1º atualizado recentemente, fallback no mais atualizado. */
export function escolherEmpreendimentoDestaque(emps, idsAtualizados) {
  if (!emps || emps.length === 0) return null;
  const atualizados = emps.filter((e) => idsAtualizados?.has(e.id) && e.capa);
  if (atualizados.length > 0) {
    return atualizados.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  }
  return emps.slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
}

// ---------- Card grande: empreendimento ----------

function bentoEmpreendimento(emp, atualizado) {
  const linha = nomeLinha(emp.linhaId);

  const badges = el("div", { class: "bento-badges" });
  if (SELOS[emp.situacao]) badges.appendChild(el("span", { class: `badge badge-${emp.situacao}` }, SELOS[emp.situacao]));
  if (atualizado) badges.appendChild(el("span", { class: "badge badge-atualizado" }, SELOS.atualizado));
  if (linha) badges.appendChild(el("span", { class: "badge" }, linha));

  const meta = [];
  if (emp.cidade) meta.push(formatLocal(emp.bairro, emp.cidade));
  if (emp.etapaAtual) meta.push(emp.etapaAtual);

  const body = el("div", { class: "bento-card-body" },
    el("span", { class: "bento-eyebrow" }, INICIO.bento.destaque),
    el("h3", { class: "bento-titulo" }, emp.nome),
    el("div", { class: "bento-meta" }, ...meta.map((t) => el("span", null, t))),
    el("span", { class: "bento-cta" }, PRODUTOS.verMateriais, " ›"),
  );

  return el("a",
    { class: "bento-card bento-big", href: `#/produtos/${emp.id}`, "aria-label": `${emp.nome}. ${linha}` },
    emp.capa ? el("img", { src: emp.capa, alt: "", loading: "lazy" }) : null,
    badges,
    body,
  );
}

// ---------- Pequeno 1: comunicado (card azul sólido) ----------

function bentoComunicado(c) {
  const isCritico = c.importancia === "critico";
  const isImportante = c.importancia !== "normal";
  const theme = isCritico ? "danger" : isImportante ? "primary" : "primary";

  const badges = el("div", { class: "bento-mini-badges" });
  if (isImportante) badges.appendChild(el("span", { class: "badge badge-importante" }, SELOS.importante));

  return el("a",
    {
      class: `bento-card bento-sm bento-sm-flat bento-theme-${theme}`,
      href: `#/comunicados/${c.id}`,
      "aria-label": `${COMUNICADOS.titulo}: ${c.titulo}`,
    },
    el("div", { class: "bento-mini-head" },
      el("span", { class: "bento-mini-icon" }, icon("bell-plus")),
      badges,
    ),
    el("div", { class: "bento-mini-body" },
      el("span", { class: "bento-eyebrow" }, INICIO.bento.comunicado),
      el("h3", { class: "bento-titulo" }, c.titulo),
      el("div", { class: "bento-meta" },
        el("span", null, c.categoria),
        el("span", null, formatDate(c.publishedAt)),
      ),
    ),
  );
}

// ---------- Pequeno 2: compromisso da agenda ----------

function bentoCompromisso(cp) {
  const data = cp.data ? new Date(cp.data + "T00:00:00") : null;
  const diaNum = data ? String(data.getDate()).padStart(2, "0") : "—";
  const mesCurto = data
    ? new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(data).replace(".", "").toUpperCase()
    : "";

  const badges = el("div", { class: "bento-mini-badges" });
  if (cp.convite) badges.appendChild(el("span", { class: "badge badge-convite" }, SELOS.convite));

  return el("a",
    {
      class: "bento-card bento-sm bento-sm-flat bento-theme-neutral",
      href: `#/agenda/${cp.id}`,
      "aria-label": `${AGENDA.titulo}: ${cp.titulo}`,
    },
    el("div", { class: "bento-mini-head" },
      el("div", { class: "bento-date" },
        el("span", { class: "bento-date-dia" }, diaNum),
        el("span", { class: "bento-date-mes" }, mesCurto),
      ),
      badges,
    ),
    el("div", { class: "bento-mini-body" },
      el("span", { class: "bento-eyebrow" }, INICIO.bento.proximoAgenda),
      el("h3", { class: "bento-titulo" }, cp.titulo),
      el("div", { class: "bento-meta" },
        el("span", null, TIPO_LABEL[cp.tipo] || cp.tipo),
        el("span", null, `${cp.hora}${cp.localOuLink ? " · " + cp.localOuLink : ""}`),
      ),
    ),
  );
}

// ---------- Placeholder quando não há conteúdo ----------

function bentoPlaceholderSmall(kind, texto) {
  return el("div",
    { class: "bento-card bento-sm bento-sm-flat bento-theme-neutral bento-empty" },
    el("div", { class: "bento-mini-body" },
      el("p", { class: "bento-meta" }, texto),
    ),
  );
}
