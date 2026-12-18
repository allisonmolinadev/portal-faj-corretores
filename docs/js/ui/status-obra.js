/**
 * Bloco "Status da obra": barra de avanço geral, andamento atual e
 * um box por etapa com o progresso em círculo.
 */

import { el } from "../utils/dom.js";
import { formatPercent } from "../utils/format.js";
import { ETAPAS_OBRA } from "../config/constants.js";
import { EMPREENDIMENTO, SELOS } from "../config/copy.js";

const C = EMPREENDIMENTO.statusObra;
const SVG = "http://www.w3.org/2000/svg";
const RAIO = 22.5;                       // anel de 48px com traço de 3px
const CIRC = 2 * Math.PI * RAIO;
const SEM_DADO = "—";

/** "32,08%" ou "—" quando o valor ainda não foi informado. */
function textoPct(v) {
  return isNum(v) ? formatPercent(clamp(v)) : SEM_DADO;
}

/** Tem algum dado de obra para mostrar? */
export function temDadosObra(obra) {
  if (!obra) return false;
  return ETAPAS_OBRA.some((k) => isNum(obra.etapas?.[k])) || isNum(obra.avancoGeral);
}

/** Barra horizontal acessível. `fill()` aplica o valor (animado via CSS). */
export function progressBar(valor, rotulo, { animate = true } = {}) {
  const fillEl = el("span", { class: "progress-fill" });
  const bar = el("div", { class: "progress", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100" }, fillEl);
  let v = clamp(valor);
  let vazio = !isNum(valor);
  const aria = () => {
    if (vazio) { bar.removeAttribute("aria-valuenow"); bar.setAttribute("aria-label", rotulo); return; }
    bar.setAttribute("aria-valuenow", String(v));
    bar.setAttribute("aria-label", `${rotulo}: ${formatPercent(v)}`);
  };
  bar.fill = () => { fillEl.style.width = vazio ? "0%" : `${v}%`; };
  bar.set = (novo) => { vazio = false; v = clamp(novo); aria(); bar.fill(); };
  aria();
  if (!animate) bar.fill();
  return bar;
}

/** Anel de progresso em SVG: começa no topo e segue no sentido horário. */
export function progressRing(valor, rotulo, { animate = true } = {}) {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 48 48");
  svg.setAttribute("class", "progress-ring");
  svg.setAttribute("aria-hidden", "true");
  const circulo = (classe) => {
    const c = document.createElementNS(SVG, "circle");
    c.setAttribute("cx", "24"); c.setAttribute("cy", "24"); c.setAttribute("r", String(RAIO));
    c.setAttribute("class", classe);
    return c;
  };
  const arco = circulo("progress-ring-arco");
  arco.style.strokeDasharray = String(CIRC);
  arco.style.strokeDashoffset = String(CIRC);
  svg.append(circulo("progress-ring-trilho"), arco);

  const wrap = el("div", { class: "progress-ring-wrap", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100" });
  wrap.appendChild(svg);
  let v = clamp(valor);
  let vazio = !isNum(valor);
  const aria = () => {
    if (vazio) { wrap.removeAttribute("aria-valuenow"); wrap.setAttribute("aria-label", rotulo); return; }
    wrap.setAttribute("aria-valuenow", String(v));
    wrap.setAttribute("aria-label", `${rotulo}: ${formatPercent(v)}`);
  };
  wrap.fill = () => {
    arco.style.strokeDashoffset = String(CIRC * (1 - v / 100));
    // Com 0%, só o trilho aparece.
    arco.style.visibility = !vazio && v > 0 ? "visible" : "hidden";
  };
  wrap.set = (novo) => { vazio = false; v = clamp(novo); aria(); wrap.fill(); };
  aria();
  if (!animate) wrap.fill();
  return wrap;
}

/** Box de uma etapa: círculo + nome + percentual. */
export function etapaBox(nome, valor, opts) {
  const ring = progressRing(valor, nome, opts);
  const pct = el("span", { class: "obra-etapa-pct" }, textoPct(valor));
  const box = el("div", { class: "obra-etapa" },
    ring,
    el("div", { class: "obra-etapa-texto" },
      el("span", { class: "obra-etapa-nome" }, nome),
      pct,
    ),
  );
  box.ring = ring;
  box.set = (novo) => { ring.set(novo); pct.textContent = formatPercent(clamp(novo)); };
  return box;
}

/**
 * Aparece em todo empreendimento. Valor não informado vira "—", com
 * anel e barra vazios: nada de percentual inventado.
 */
export function statusObraBloco({ obra, situacao }) {
  obra = obra || {};
  const animaveis = [];

  const bar = progressBar(obra.avancoGeral, C.avancoGeral);
  animaveis.push(bar);
  const geral = el("div", { class: "obra-geral" },
    bar,
    el("span", { class: "obra-geral-pct" }, textoPct(obra.avancoGeral)),
  );

  const situacaoTxt = C.situacoes[situacao] || SELOS[situacao];
  const andamento = situacaoTxt
    ? el("p", { class: "obra-andamento" }, `${C.andamentoAtual} `, el("strong", null, situacaoTxt))
    : null;

  const boxes = ETAPAS_OBRA
    .map((k) => {
      const box = etapaBox(C.etapas[k], obra.etapas?.[k]);
      animaveis.push(box.ring);
      return box;
    });

  const bloco = el("div", { class: "obra-status" },
    el("h3", { class: "obra-status-titulo" }, C.titulo),
    geral,
    andamento,
    el("div", { class: "obra-etapas" }, ...boxes),
  );

  // Preenche uma vez, quando o bloco entra na tela.
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) {
    animaveis.forEach((a) => a.fill());
  } else {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        requestAnimationFrame(() => animaveis.forEach((a) => a.fill()));
        io.disconnect();
      }
    }, { threshold: 0.2 });
    io.observe(bloco);
  }

  return bloco;
}

function isNum(v) {
  return typeof v === "number" && Number.isFinite(v);
}

function clamp(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.min(100, Math.max(0, Math.round(n * 100) / 100));
}
