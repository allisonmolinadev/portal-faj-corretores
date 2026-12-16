/** Tela 4 — Produtos. */

import { el } from "../utils/dom.js";
import { icon } from "../ui/icons.js";
import { PRODUTOS, SISTEMA, mensagemErro } from "../config/copy.js";
import { getState } from "../state/store.js";
import { empreendimentoCard } from "../ui/empreendimento-card.js";
import * as empreendimentosSvc from "../services/empreendimentos.js";
import * as materiaisSvc from "../services/materiais.js";

export function renderProdutos() {
  const session = getState().session;
  const imobNome = session?.imobiliaria?.nome || "a sua imobiliária";

  const buscaInput = el("input", {
    type: "search",
    class: "field-input",
    placeholder: PRODUTOS.busca,
    "aria-label": PRODUTOS.busca,
    autocomplete: "off",
  });
  const busca = el("div", { class: "search-field produtos-busca" },
    el("span", { class: "search-icon" }, icon("search")),
    buscaInput,
  );

  const filtros = el("div", { class: "chip-row produtos-filtros", role: "tablist", "aria-label": "Filtro por linha" });

  const grid = el("div", { class: "produtos-grid" }, ...skeletons(4));

  const contador = el("p", { class: "produtos-contador", "aria-live": "polite" }, "");

  const page = el("section", { class: "produtos" },
    el("div", { class: "page-header" },
      el("h1", { class: "page-title" }, PRODUTOS.titulo),
      el("p", { class: "page-sub" }, PRODUTOS.subtitulo(imobNome)),
    ),
    el("div", { class: "produtos-controles" }, busca, filtros),
    contador,
    grid,
  );

  // Estado local da tela.
  const state = { linha: "todos", busca: "", idsAtualizados: new Set(), emps: [] };
  let seq = 0; // evita race de buscas simultâneas

  async function loadLinhas() {
    try {
      const linhas = await empreendimentosSvc.linhasDisponiveis();
      // Regra do PDF: com 1 linha só, filtros somem.
      if (linhas.length <= 1) {
        filtros.hidden = true;
        return;
      }
      const chips = [chipFiltro({ id: "todos", nome: PRODUTOS.filtros.todos }, true)];
      for (const l of linhas) chips.push(chipFiltro(l, false));
      filtros.replaceChildren(...chips);

      filtros.addEventListener("click", (e) => {
        const chip = e.target.closest(".chip");
        if (!chip) return;
        const id = chip.dataset.linhaId;
        state.linha = id;
        [...filtros.querySelectorAll(".chip")].forEach((c) => {
          c.setAttribute("aria-pressed", c.dataset.linhaId === id ? "true" : "false");
        });
        refresh();
      });
    } catch { filtros.hidden = true; }
  }

  async function prefetchAtualizados() {
    try {
      const ids = await materiaisSvc.empreendimentosComAtualizacaoRecente();
      state.idsAtualizados = new Set(ids);
    } catch { /* mantém vazio */ }
  }

  async function refresh() {
    const my = ++seq;
    grid.replaceChildren(...skeletons(4));
    contador.textContent = "";
    try {
      const emps = await empreendimentosSvc.listar({ linha: state.linha, busca: state.busca });
      if (my !== seq) return;
      state.emps = emps;
      renderGrid();
    } catch (err) {
      if (my !== seq) return;
      grid.replaceChildren(estadoVazio(mensagemErro(err)));
    }
  }

  function renderGrid() {
    if (state.emps.length === 0) {
      const msg = state.busca ? PRODUTOS.buscaVazia : PRODUTOS.vazio;
      grid.replaceChildren(estadoVazio(msg));
      contador.textContent = "";
      return;
    }
    const nodes = state.emps.map((e) => empreendimentoCard(e, {
      atualizadoRecentemente: state.idsAtualizados.has(e.id),
      showLocation: true,
      showAction: true,
    }));
    grid.replaceChildren(...nodes);
    contador.textContent = state.emps.length === 1
      ? "1 empreendimento"
      : `${state.emps.length} empreendimentos`;
  }

  // Busca em tempo real com debounce.
  let timer;
  buscaInput.addEventListener("input", (e) => {
    const v = e.target.value;
    clearTimeout(timer);
    timer = setTimeout(() => { state.busca = v; refresh(); }, 180);
  });

  // Carregamento inicial em paralelo.
  (async () => {
    await Promise.all([loadLinhas(), prefetchAtualizados()]);
    refresh();
  })();

  return page;
}

function chipFiltro(linha, active) {
  return el("button",
    {
      type: "button",
      class: "chip",
      "aria-pressed": active ? "true" : "false",
      dataset: { linhaId: linha.id },
    },
    linha.nome,
  );
}

function estadoVazio(msg) {
  return el("div", { class: "empty" },
    el("div", { class: "empty-icon" }, icon("info")),
    el("p", { class: "empty-text" }, msg),
  );
}

function skeletons(n) {
  const arr = [];
  for (let i = 0; i < n; i++) arr.push(el("div", { class: "skeleton skeleton-card", "aria-hidden": "true" }));
  return arr;
}
