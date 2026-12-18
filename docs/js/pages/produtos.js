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
  const filtrosTipo = el("div", { class: "chip-row produtos-filtros produtos-filtros-tipo", role: "group", "aria-label": "Filtro por tipo", hidden: true });
  const filtrosCidade = el("div", { class: "chip-row produtos-filtros produtos-filtros-cidade", role: "group", "aria-label": "Filtro por cidade", hidden: true });

  const grid = el("div", { class: "produtos-grid" }, ...skeletons(4));

  const contador = el("p", { class: "produtos-contador", "aria-live": "polite" }, "");

  const page = el("section", { class: "produtos" },
    el("div", { class: "page-header" },
      el("h1", { class: "page-title" }, PRODUTOS.titulo),
      el("p", { class: "page-sub" }, PRODUTOS.subtitulo(imobNome)),
    ),
    el("div", { class: "produtos-controles" }, busca, filtros, filtrosTipo, filtrosCidade),
    contador,
    grid,
  );

  // Estado local da tela.
  const state = { linha: "todos", cidade: "todas", tipo: "todos", busca: "", idsAtualizados: new Set(), emps: [] };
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

  async function loadTipos() {
    try {
      const tipos = await empreendimentosSvc.tiposDisponiveis();
      montarChips(filtrosTipo, "tipo", [
        ["todos", PRODUTOS.filtroTipo.todos],
        ...tipos.map((t) => [t, PRODUTOS.filtroTipo[t]]),
      ]);
    } catch { filtrosTipo.hidden = true; }
  }

  /** Grupo de chips de escolha única que grava em state[chave]. */
  function montarChips(grupo, chave, opcoes) {
    grupo.replaceChildren(...opcoes.map(([id, nome], i) => el("button",
      { type: "button", class: "chip", "aria-pressed": i === 0 ? "true" : "false", dataset: { valor: id } }, nome)));
    grupo.hidden = false;
    grupo.addEventListener("click", (e) => {
      const alvo = e.target.closest(".chip");
      if (!alvo) return;
      state[chave] = alvo.dataset.valor;
      [...grupo.querySelectorAll(".chip")].forEach((c) => {
        c.setAttribute("aria-pressed", c.dataset.valor === state[chave] ? "true" : "false");
      });
      refresh();
    });
  }

  async function loadCidades() {
    try {
      const cidades = await empreendimentosSvc.cidadesDisponiveis();
      // Mesma regra das linhas: com 1 cidade só, o filtro some.
      if (cidades.length <= 1) return;
      montarChips(filtrosCidade, "cidade", [
        ["todas", PRODUTOS.filtroCidade.todas],
        ...cidades.map((c) => [c.id, PRODUTOS.filtroCidade.rotulo(c.cidade, c.uf)]),
      ]);
    } catch { filtrosCidade.hidden = true; }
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
      const emps = await empreendimentosSvc.listar({ linha: state.linha, cidade: state.cidade, tipo: state.tipo, busca: state.busca });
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
      const filtrando = state.linha !== "todos" || state.cidade !== "todas" || state.tipo !== "todos";
      const msg = state.busca ? PRODUTOS.buscaVazia : filtrando ? PRODUTOS.filtroSemResultado : PRODUTOS.vazio;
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
    await Promise.all([loadLinhas(), loadTipos(), loadCidades(), prefetchAtualizados()]);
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
