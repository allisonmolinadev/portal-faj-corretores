/**
 * Vitrine do design system para aprovação visual.
 * Rota: #/dev/design-system — visível só com ?dev=1 (o router já bloqueia
 * esta rota quando dev.enabled === false).
 */

import { el } from "../utils/dom.js";
import { icon } from "../ui/icons.js";
import { field } from "../ui/field.js";
import { empreendimentoCard } from "../ui/empreendimento-card.js";
import { EMPREENDIMENTOS } from "../mock/empreendimentos.js";
import { getState } from "../state/store.js";
import { renderNotFound } from "./not-found.js";

export function renderDesignSystem() {
  if (!getState().dev.enabled) return renderNotFound();
  const page = el("section", { class: "ds" });
  page.appendChild(head());
  page.appendChild(tokenColors());
  page.appendChild(typography());
  page.appendChild(buttons());
  page.appendChild(inputs());
  page.appendChild(chipsBadges());
  page.appendChild(cardsSection());
  page.appendChild(callouts());
  page.appendChild(iconsSection());
  return page;
}

function head() {
  const switcher = el("div", { class: "ds-theme-switch", role: "tablist", "aria-label": "Alternar tema para visualização" });
  const btnLight = el("button", { type: "button", "aria-pressed": "false" }, "Claro");
  const btnDark  = el("button", { type: "button", "aria-pressed": "false" }, "Escuro");
  const current  = document.documentElement.getAttribute("data-theme") || "light";
  (current === "dark" ? btnDark : btnLight).setAttribute("aria-pressed", "true");
  btnLight.addEventListener("click", () => switchTheme("light"));
  btnDark.addEventListener("click", () => switchTheme("dark"));
  switcher.append(btnLight, btnDark);
  function switchTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    btnLight.setAttribute("aria-pressed", t === "light" ? "true" : "false");
    btnDark.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
  }

  return el("header", { class: "ds-head" },
    el("div", { class: "ds-section-label" }, "Design system · prévia"),
    el("h1", { class: "ds-title" }, "Linguagem visual proposta"),
    el("p", { class: "ds-sub" }, "Prévia dos novos tokens, componentes e estados nos dois temas. Para aplicar na aplicação inteira, aprove por aqui e sigamos para a Etapa 3."),
    switcher,
  );
}

function section(label, title, ...nodes) {
  return el("section", { class: "ds-section" },
    el("div", null,
      el("div", { class: "ds-section-label" }, label),
      el("h2", { class: "ds-section-title" }, title),
    ),
    ...nodes,
  );
}

// ---------- Tokens ----------

function tokenColors() {
  const items = [
    { name: "bg",         code: "var(--color-bg)",         bg: "var(--color-bg)" },
    { name: "surface-1",  code: "var(--color-surface-1)",  bg: "var(--color-surface-1)" },
    { name: "surface-2",  code: "var(--color-surface-2)",  bg: "var(--color-surface-2)" },
    { name: "surface-3",  code: "var(--color-surface-3)",  bg: "var(--color-surface-3)" },
    { name: "primary",    code: "var(--color-primary)",    bg: "var(--color-primary)" },
    { name: "primary-soft", code: "var(--color-primary-soft)", bg: "var(--color-primary-soft)" },
    { name: "success",    code: "var(--color-success)",    bg: "var(--color-success)" },
    { name: "warning",    code: "var(--color-warning)",    bg: "var(--color-warning)" },
    { name: "danger",     code: "var(--color-danger)",     bg: "var(--color-danger)" },
    { name: "info",       code: "var(--color-info)",       bg: "var(--color-info)" },
  ];
  const grid = el("div", { class: "ds-grid" },
    ...items.map((s) =>
      el("div", { class: "ds-swatch", style: `background:${s.bg}` },
        el("div", { class: "ds-swatch-top" }),
        el("div", { class: "ds-swatch-label" },
          el("span", { class: "ds-swatch-name" }, s.name),
          el("span", { class: "ds-swatch-code" }, s.code),
        ),
      ),
    ),
  );
  return section("Tokens", "Cores", el("div", { class: "ds-stage" }, grid));
}

function typography() {
  const stage = el("div", { class: "ds-stage" },
    sample("display", "Portal premium para corretores", "--text-display · weight-extrabold"),
    sample("3xl",     "Everything in one place", "--text-3xl · weight-bold"),
    sample("2xl",     "Página do empreendimento", "--text-2xl · weight-bold"),
    sample("xl",      "Comunicados importantes", "--text-xl · weight-bold"),
    sample("lg",      "Título de card", "--text-lg · weight-semibold"),
    sample("md",      "Subtítulo compacto", "--text-md · weight-semibold"),
    sample("base",    "Corpo de texto padrão, confortável de ler em parágrafos longos.", "--text-base"),
    sample("sm",      "Meta e rótulos secundários.", "--text-sm"),
    sample("xs",      "FORMATO EM CAIXA ALTA / LETTER-SPACING ABERTO", "--text-xs · tracking-wider"),
  );
  return section("Fundação", "Tipografia", stage);
}
function sample(sizeKey, text, label) {
  return el("div", { class: "ds-type-sample" },
    el("span", { class: "label" }, label),
    el("div", { style: `font-size: var(--text-${sizeKey}); font-weight: var(--weight-${sizeKey === 'display' ? 'extrabold' : (sizeKey === '3xl' || sizeKey === '2xl' || sizeKey === 'xl' ? 'bold' : 'medium')}); letter-spacing: ${sizeKey.startsWith('2') || sizeKey.startsWith('3') || sizeKey === 'display' || sizeKey === 'xl' ? 'var(--tracking-tight)' : 'normal'}; line-height: var(--leading-tight)` }, text),
  );
}

// ---------- Componentes ----------

function buttons() {
  return section("Componentes", "Botões",
    el("div", { class: "ds-stage" },
      el("div", { class: "ds-row" },
        el("button", { class: "btn btn-primary" }, "Primário"),
        el("button", { class: "btn btn-secondary" }, "Secundário"),
        el("button", { class: "btn btn-ghost" }, "Ghost"),
        el("button", { class: "btn btn-danger" }, "Ação crítica"),
        el("button", { class: "btn-icon", "aria-label": "Baixar" }, icon("download")),
      ),
      el("div", { class: "ds-row" },
        el("button", { class: "btn btn-primary btn-sm" }, "Pequeno"),
        el("button", { class: "btn btn-primary" }, "Normal"),
        el("button", { class: "btn btn-primary btn-lg" }, "Grande"),
        el("button", { class: "btn btn-primary btn-block", style: "max-width:320px" }, "Bloco"),
      ),
      el("div", { class: "ds-row" },
        el("button", { class: "btn btn-primary", disabled: true }, "Desabilitado"),
        el("button", { class: "btn btn-secondary", "aria-busy": "true", disabled: true }, "Carregando..."),
      ),
    ),
  );
}

function inputs() {
  const f1 = field({ label: "E-mail", name: "email", type: "email", placeholder: "seu@email.com", hint: "Usamos esse e-mail só para você acessar o portal." });
  const f2 = field({ label: "Senha", name: "pwd", type: "password", togglePassword: true });
  const f3 = field({ label: "Busca", name: "busca", placeholder: "Buscar empreendimento" });
  f3.input.value = "Aurora";
  return section("Componentes", "Inputs",
    el("div", { class: "ds-stage" },
      el("div", { class: "ds-grid" },
        f1.node, f2.node, f3.node,
      ),
    ),
  );
}

function chipsBadges() {
  return section("Componentes", "Chips, selos e abas",
    el("div", { class: "ds-stage" },
      el("div", { class: "ds-chip-area" },
        el("button", { class: "chip", "aria-pressed": "true" }, "Todos"),
        el("button", { class: "chip" }, "FAJ Invest"),
        el("button", { class: "chip" }, "FAJ Level"),
        el("button", { class: "chip" }, "FAJ Realiza"),
      ),
      el("div", { class: "ds-chip-area" },
        el("span", { class: "badge badge-primary" }, "Primário"),
        el("span", { class: "badge badge-soft" }, "Soft"),
        el("span", { class: "badge badge-success" }, "Sucesso"),
        el("span", { class: "badge badge-warning" }, "Alerta"),
        el("span", { class: "badge badge-danger" }, "Perigo"),
        el("span", { class: "badge badge-info" }, "Info"),
      ),
      el("div", { class: "ds-chip-area" },
        el("span", { class: "badge badge-novo" }, "Novo"),
        el("span", { class: "badge badge-atualizado" }, "Atualizado"),
        el("span", { class: "badge badge-importante" }, "Importante"),
        el("span", { class: "badge badge-convite" }, "Convite"),
      ),
    ),
  );
}

function cardsSection() {
  const emp = EMPREENDIMENTOS.find((e) => e.id === "emp-01");
  return section("Componentes", "Cards",
    el("div", { class: "ds-dual" },
      el("div", { class: "ds-stage" },
        el("span", { class: "ds-code" }, "card-media (empreendimento)"),
        empreendimentoCard(emp, { atualizadoRecentemente: true, showLocation: true, showAction: true }),
      ),
      el("div", { class: "ds-stage" },
        el("span", { class: "ds-code" }, "card padrão"),
        el("div", { class: "card" },
          el("div", { class: "card-body" },
            el("div", { class: "card-title" }, "Materiais atualizados"),
            el("p", { class: "card-sub" }, "Veja o que mudou no portal desde a última visita."),
          ),
        ),
      ),
    ),
  );
}

function callouts() {
  return section("Destaques", "Card de destaque (azul sólido)",
    el("div", { class: "ds-callout" },
      el("span", { class: "ds-callout-eyebrow" }, "Comunicado importante"),
      el("h3", { class: "ds-callout-title" }, "Nova tabela FAJ Invest disponível para consulta"),
      el("p", null, "Use esse destaque com moderação — no máximo um por tela, em blocos que já existem."),
      el("div", null, el("a", { href: "#/dev/design-system", class: "btn btn-secondary", style: "background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.2)" }, "Abrir comunicado")),
    ),
  );
}

function iconsSection() {
  const names = ["home","boxes","calendar","bell","bell-plus","shield","building","folder","users","chart","user","search","check","close","eye","eye-off","arrow_back","download","warning","info","sun","moon","logout"];
  return section("Fundação", "Ícones",
    el("div", { class: "ds-stage" },
      el("div", { class: "ds-grid" },
        ...names.map((n) =>
          el("div", { class: "ds-stage", style: "display:flex;align-items:center;gap:8px;padding:12px" },
            el("span", { style: "width:40px;height:40px;border-radius:14px;background:var(--color-primary-soft);color:var(--color-primary);display:grid;place-items:center" }, icon(n)),
            el("span", { class: "ds-code" }, n),
          ),
        ),
      ),
    ),
  );
}
