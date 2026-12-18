/** Gestão → Imobiliárias e corretores (2 abas). */

import { el, normalize } from "../../utils/dom.js";
import { gestaoTabs } from "../../ui/gestao-tabs.js";
import { toolbar } from "../../ui/toolbar.js";
import { dataTable } from "../../ui/data-table.js";
import { field } from "../../ui/field.js";
import { selectField } from "./empreendimentos.js";
import { confirmDialog } from "../../ui/confirm-dialog.js";
import { showError, showSuccess } from "../../ui/toast.js";
import { GESTAO, SISTEMA, mensagemErro } from "../../config/copy.js";
import { getState } from "../../state/store.js";
import { imobiliarias, corretores, catalogos } from "../../services/gestao.js";

const LINHAS_OPTS = [
  { value: "invest", label: "FAJ Invest" },
  { value: "level", label: "FAJ Level" },
  { value: "realiza", label: "FAJ Realiza" },
];

export function renderGestaoImobiliarias() {
  const session = getState().session;
  const canEdit = session?.permissions?.imobiliarias === "editar";

  const tabs = el("div", { class: "sub-tabs" },
    el("button", { type: "button", class: "sub-tab is-active", dataset: { aba: "imobiliarias" } }, GESTAO.imobiliarias.abas[0]),
    el("button", { type: "button", class: "sub-tab", dataset: { aba: "corretores" } }, GESTAO.imobiliarias.abas[1]),
  );
  const content = el("div", null);

  tabs.addEventListener("click", (e) => {
    const b = e.target.closest(".sub-tab");
    if (!b) return;
    [...tabs.querySelectorAll(".sub-tab")].forEach((x) => x.classList.toggle("is-active", x === b));
    renderAba(b.dataset.aba);
  });

  const page = el("section", { class: "gestao" },
    gestaoTabs(),
    el("div", { class: "page-header" }, el("h1", { class: "page-title" }, GESTAO.menu.imobiliarias)),
    tabs,
    content,
  );

  function renderAba(aba) {
    if (aba === "imobiliarias") content.replaceChildren(renderImobs(canEdit));
    else content.replaceChildren(renderCorrets(canEdit));
  }
  renderAba("imobiliarias");
  return page;
}

function renderImobs(canEdit) {
  const slot = el("div", null);
  const state = { busca: "", data: [] };
  const tb = toolbar({
    searchPlaceholder: "Buscar imobiliária",
    primaryLabel: canEdit ? GESTAO.imobiliarias.novaImobiliaria : null,
    primaryHref: canEdit ? "#/gestao/imobiliarias/novo" : null,
    onSearch: (v) => refresh(v),
  });

  async function refresh(busca) {
    if (busca !== undefined) state.busca = busca;
    slot.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.carregando));
    try {
      let data = await imobiliarias.listar();
      if (state.busca) {
        const q = normalize(state.busca);
        data = data.filter((i) => normalize(i.nome).includes(q));
      }
      state.data = data;
      render();
    } catch { slot.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.naoFoiPossivelCarregar)); }
  }
  function render() {
    slot.replaceChildren(dataTable({
      columns: [
        { key: "nome", label: "Nome" },
        { key: "linhas", label: "Linhas", render: (r) => (r.linhas || []).map((id) => LINHAS_OPTS.find((l) => l.value === id)?.label).join(", ") },
        { key: "status", label: "Status", render: (r) => r.status === "ativo" ? el("span", { class: "badge badge-success" }, "Ativo") : el("span", { class: "badge badge-neutral" }, "Desativado") },
      ],
      rows: state.data,
      emptyMessage: state.busca ? "Nenhuma imobiliária encontrada." : "Nenhuma imobiliária cadastrada.",
      actionsRenderer: (r) => canEdit ? el("div", { style: "display:flex;gap:8px" },
        el("a", { class: "btn btn-ghost btn-sm", href: `#/gestao/imobiliarias/${r.id}/editar` }, "Editar"),
        el("button", { type: "button", class: "btn btn-ghost btn-sm", onclick: async () => {
          const ok = await confirmDialog({ title: GESTAO.imobiliarias.desativarPergunta(r.nome), message: "Esta ação pode ser revertida depois.", confirmLabel: GESTAO.imobiliarias.desativarAcesso, cancelLabel: GESTAO.imobiliarias.cancelar });
          if (!ok) return;
          try { await imobiliarias.desativar(r.id); showSuccess(GESTAO.imobiliarias.acessoDesativado); refresh(); }
          catch (err) { showError(mensagemErro(err, SISTEMA.naoFoiPossivelDesativar)); }
        } }, r.status === "ativo" ? "Desativar" : "Reativar"),
      ) : el("span", null),
    }));
  }

  refresh();
  return el("div", null, tb, slot);
}

function renderCorrets(canEdit) {
  const slot = el("div", null);
  const state = { busca: "", data: [], imobMap: new Map() };
  const tb = toolbar({
    searchPlaceholder: "Buscar corretor",
    primaryLabel: canEdit ? GESTAO.imobiliarias.novoCorretor : null,
    primaryHref: canEdit ? "#/gestao/corretores/novo" : null,
    onSearch: (v) => refresh(v),
  });

  async function refresh(busca) {
    if (busca !== undefined) state.busca = busca;
    slot.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.carregando));
    try {
      const [data, cats] = await Promise.all([corretores.listar(), catalogos()]);
      state.imobMap = new Map(cats.imobiliarias.map((i) => [i.id, i.nome]));
      let items = data;
      if (state.busca) {
        const q = normalize(state.busca);
        items = items.filter((c) => normalize(c.nome).includes(q) || normalize(c.email).includes(q));
      }
      state.data = items;
      render();
    } catch { slot.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.naoFoiPossivelCarregar)); }
  }
  function render() {
    slot.replaceChildren(dataTable({
      columns: [
        { key: "nome", label: "Nome" },
        { key: "email", label: "E-mail" },
        { key: "imob", label: "Imobiliária", render: (r) => state.imobMap.get(r.imobiliariaId) || "—" },
        { key: "status", label: "Status", render: (r) => r.status === "ativo" ? el("span", { class: "badge badge-success" }, "Ativo") : el("span", { class: "badge badge-neutral" }, "Desativado") },
      ],
      rows: state.data,
      emptyMessage: state.busca ? "Nenhum corretor encontrado." : "Nenhum corretor cadastrado.",
      actionsRenderer: (r) => canEdit ? el("div", { style: "display:flex;gap:8px" },
        el("a", { class: "btn btn-ghost btn-sm", href: `#/gestao/corretores/${r.id}/editar` }, "Editar"),
        el("button", { type: "button", class: "btn btn-ghost btn-sm", onclick: async () => {
          const ok = await confirmDialog({ title: GESTAO.imobiliarias.desativarPergunta(r.nome), message: "", confirmLabel: GESTAO.imobiliarias.desativarAcesso, cancelLabel: GESTAO.imobiliarias.cancelar });
          if (!ok) return;
          try { await corretores.desativar(r.id); showSuccess(GESTAO.imobiliarias.acessoDesativado); refresh(); }
          catch (err) { showError(mensagemErro(err, SISTEMA.naoFoiPossivelDesativar)); }
        } }, r.status === "ativo" ? "Desativar" : "Reativar"),
      ) : el("span", null),
    }));
  }

  refresh();
  return el("div", null, tb, slot);
}

// ---------- FORMS ----------

export function renderGestaoImobiliariaForm(params) {
  const isEdit = !!params.id;
  const page = el("section", { class: "gestao" },
    gestaoTabs(),
    el("div", { class: "page-header" }, el("h1", { class: "page-title" }, isEdit ? "Editar imobiliária" : GESTAO.imobiliarias.novaImobiliaria)),
    el("div", { class: "data-empty" }, SISTEMA.carregando),
  );
  (async () => {
    let initial = {};
    if (isEdit) {
      try { initial = await imobiliarias.obter(params.id); }
      catch { page.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.naoFoiPossivelCarregar)); return; }
    }
    const cats = await catalogos();
    const C = GESTAO.imobiliarias.camposImobiliaria;
    const nome = field({ label: C.nome, name: "nome", required: true, value: initial.nome || "" });

    const linhasSel = new Set(initial.linhas || []);
    const linhasBox = el("div", { class: "form-row-full" },
      el("label", { class: "field-label" }, C.linhas),
      ...LINHAS_OPTS.map((opt) =>
        el("label", { style: "display:flex;align-items:center;gap:8px;padding:6px 0" },
          el("input", { type: "checkbox", value: opt.value, checked: linhasSel.has(opt.value) ? true : null }),
          el("span", null, opt.label),
        ),
      ),
    );

    const produtosSel = new Set(initial.produtosEspecificos || []);
    const produtosBox = el("div", { class: "form-row-full" },
      el("label", { class: "field-label" }, C.produtos),
      el("p", { class: "field-hint" }, GESTAO.imobiliarias.ajudaProdutos),
      ...cats.empreendimentos.filter((e) => e.status === "ativo").map((e) =>
        el("label", { style: "display:flex;align-items:center;gap:8px;padding:6px 0" },
          el("input", { type: "checkbox", value: e.id, checked: produtosSel.has(e.id) ? true : null }),
          el("span", null, `${e.nome} (${LINHAS_OPTS.find((l) => l.value === e.linhaId)?.label})`),
        ),
      ),
    );

    const submit = el("button", { type: "submit", class: "btn btn-primary" }, "Salvar imobiliária");
    const cancel = el("a", { class: "btn btn-secondary", href: "#/gestao/imobiliarias" }, SISTEMA.cancelar);

    const form = el("form", { class: "form-page", novalidate: true },
      el("div", { class: "form-grid" }, el("div", { class: "form-row-full" }, nome.node), linhasBox, produtosBox),
      el("div", { class: "form-actions" }, submit, cancel),
    );

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!nome.getValue()) { nome.setError(SISTEMA.campoObrigatorio); return; }
      const linhas = [...linhasBox.querySelectorAll('input[type="checkbox"]:checked')].map((x) => x.value);
      if (linhas.length === 0) { showError("Escolha pelo menos uma linha."); return; }
      const produtos = [...produtosBox.querySelectorAll('input[type="checkbox"]:checked')].map((x) => x.value);
      submit.disabled = true;
      try {
        const payload = { nome: nome.getValue(), linhas, produtosEspecificos: produtos };
        if (isEdit) await imobiliarias.atualizar(params.id, payload);
        else await imobiliarias.criar(payload);
        showSuccess("Imobiliária salva.");
        location.hash = "#/gestao/imobiliarias";
      } catch (err) { showError(mensagemErro(err, SISTEMA.naoFoiPossivelSalvar)); submit.disabled = false; }
    });

    page.replaceChildren(gestaoTabs(),
      el("div", { class: "page-header" }, el("h1", { class: "page-title" }, isEdit ? "Editar imobiliária" : GESTAO.imobiliarias.novaImobiliaria)),
      form,
    );
  })();
  return page;
}

export function renderGestaoCorretorForm(params) {
  const isEdit = !!params.id;
  const page = el("section", { class: "gestao" },
    gestaoTabs(),
    el("div", { class: "page-header" }, el("h1", { class: "page-title" }, isEdit ? "Editar corretor" : GESTAO.imobiliarias.novoCorretor)),
    el("div", { class: "data-empty" }, SISTEMA.carregando),
  );
  (async () => {
    const cats = await catalogos();
    let initial = {};
    if (isEdit) {
      try { initial = await corretores.obter(params.id); }
      catch { page.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.naoFoiPossivelCarregar)); return; }
    }
    const C = GESTAO.imobiliarias.camposCorretor;
    const nome = field({ label: C.nome, name: "nome", required: true, value: initial.nome || "" });
    const email = field({ label: C.email, name: "email", required: true, type: "email", value: initial.email || "" });
    const imob = selectField(C.imobiliaria, "imobiliariaId", initial.imobiliariaId, cats.imobiliarias.map((i) => ({ value: i.id, label: i.nome })), true);
    const submit = el("button", { type: "submit", class: "btn btn-primary" }, GESTAO.imobiliarias.enviarConvite);
    const cancel = el("a", { class: "btn btn-secondary", href: "#/gestao/imobiliarias" }, SISTEMA.cancelar);

    const form = el("form", { class: "form-page", novalidate: true },
      el("div", { class: "form-grid" }, el("div", { class: "form-row-full" }, nome.node), el("div", { class: "form-row-full" }, email.node), el("div", { class: "form-row-full" }, imob.node)),
      el("div", { class: "form-actions" }, submit, cancel),
    );
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let valid = true;
      for (const f of [nome, email, imob]) { if (!f.getValue()) { f.setError(SISTEMA.campoObrigatorio); valid = false; } else f.clearError(); }
      if (!valid) return;
      submit.disabled = true;
      try {
        const payload = { nome: nome.getValue(), email: email.getValue(), imobiliariaId: imob.getValue() };
        if (isEdit) await corretores.atualizar(params.id, payload);
        else        await corretores.enviarConvite(payload);
        showSuccess(GESTAO.imobiliarias.conviteEnviado(email.getValue()));
        location.hash = "#/gestao/imobiliarias";
      } catch (err) { showError(mensagemErro(err, SISTEMA.naoFoiPossivelSalvar)); submit.disabled = false; }
    });

    page.replaceChildren(gestaoTabs(),
      el("div", { class: "page-header" }, el("h1", { class: "page-title" }, isEdit ? "Editar corretor" : GESTAO.imobiliarias.novoCorretor)),
      form,
    );
  })();
  return page;
}
