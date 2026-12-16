/** Gestão → Materiais. Campo "Mês de referência" só aparece para Fotos de obra. */

import { el, normalize } from "../../utils/dom.js";
import { gestaoTabs } from "../../ui/gestao-tabs.js";
import { toolbar } from "../../ui/toolbar.js";
import { dataTable } from "../../ui/data-table.js";
import { field } from "../../ui/field.js";
import { selectField, textareaField } from "./empreendimentos.js";
import { showError, showSuccess } from "../../ui/toast.js";
import { GESTAO, SISTEMA, mensagemErro } from "../../config/copy.js";
import { getState } from "../../state/store.js";
import { formatDate } from "../../utils/format.js";
import { materiais, catalogos } from "../../services/gestao.js";

export function renderGestaoMateriais() {
  const canEdit = getState().session?.permissions?.materiais === "editar";

  const tableSlot = el("div", null);
  const tb = toolbar({
    searchPlaceholder: "Buscar material",
    primaryLabel: canEdit ? GESTAO.materiais.novo : null,
    primaryHref: canEdit ? "#/gestao/materiais/novo" : null,
    onSearch: (v) => refresh(v),
  });

  const page = el("section", { class: "gestao" },
    gestaoTabs(),
    el("div", { class: "page-header" }, el("h1", { class: "page-title" }, GESTAO.menu.materiais)),
    tb,
    tableSlot,
  );

  const state = { busca: "", data: [], empMap: new Map() };

  async function refresh(busca) {
    if (busca !== undefined) state.busca = busca;
    tableSlot.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.carregando));
    try {
      const [data, cats] = await Promise.all([materiais.listar(), catalogos()]);
      state.empMap = new Map(cats.empreendimentos.map((e) => [e.id, e]));
      let items = data;
      if (state.busca) {
        const q = normalize(state.busca);
        items = items.filter((m) => normalize(m.nome).includes(q));
      }
      state.data = items;
      render();
    } catch {
      tableSlot.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.naoFoiPossivelCarregar));
    }
  }

  function render() {
    tableSlot.replaceChildren(
      dataTable({
        columns: [
          { key: "nome", label: "Material" },
          { key: "emp", label: "Empreendimento", render: (r) => state.empMap.get(r.empreendimentoId)?.nome || "—" },
          { key: "cat", label: "Categoria", render: (r) => GESTAO.materiais.campos && catNome(r.categoriaId) },
          { key: "upd", label: "Atualização", render: (r) => formatDate(r.updatedAt) },
        ],
        rows: state.data,
        emptyMessage: state.busca ? "Nenhum material encontrado." : "Nenhum material cadastrado.",
        actionsRenderer: (r) => canEdit
          ? el("a", { class: "btn btn-ghost btn-sm", href: `#/gestao/materiais/${r.id}/editar` }, "Editar")
          : el("span", null),
      }),
    );
  }

  refresh();
  return page;
}

const CATS = [
  { value: "book",   label: "Book",              exigeMes: false },
  { value: "fotos",  label: "Fotos de obra",     exigeMes: true },
  { value: "tres_d", label: "3D",                exigeMes: false },
  { value: "posts",  label: "Posts e criativos", exigeMes: false },
  { value: "videos", label: "Vídeos",            exigeMes: false },
];
const catNome = (id) => CATS.find((c) => c.value === id)?.label || id;

export function renderGestaoMaterialForm(params) {
  const isEdit = !!params.id;
  const page = el("section", { class: "gestao" },
    gestaoTabs(),
    el("div", { class: "page-header" }, el("h1", { class: "page-title" }, isEdit ? "Editar material" : GESTAO.materiais.novo)),
    el("div", { class: "data-empty" }, SISTEMA.carregando),
  );

  (async () => {
    const cats = await catalogos();
    let initial = {};
    if (isEdit) {
      try { initial = await materiais.obter(params.id); }
      catch { page.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.naoFoiPossivelCarregar)); return; }
    }

    const C = GESTAO.materiais.campos;
    const emp = selectField(C.empreendimento, "empreendimentoId", initial.empreendimentoId, cats.empreendimentos.map((e) => ({ value: e.id, label: e.nome })), true);
    const cat = selectField(C.categoria, "categoriaId", initial.categoriaId, CATS.map((c) => ({ value: c.value, label: c.label })), true);
    const nome = field({ label: C.nome, name: "nome", required: true, value: initial.nome || "" });
    const arquivo = field({ label: C.arquivo, name: "arquivo", required: true, value: initial.arquivo || "", hint: GESTAO.materiais.ajudaArquivo });
    const dataUpd = field({ type: "date", label: C.dataAtualizacao, name: "updatedAt", value: (initial.updatedAt || "").slice(0, 10) });
    const mes = field({ type: "month", label: C.mesReferencia, name: "mesReferencia", value: initial.mesReferencia || "" });

    // Campo "Mês de referência" só aparece para a categoria Fotos de obra
    const mesWrap = el("div", { class: "form-row-full", hidden: true }, mes.node);
    function updateMesVisibility() {
      const show = cat.getValue() === "fotos";
      mesWrap.hidden = !show;
    }
    cat.input.addEventListener("change", updateMesVisibility);
    updateMesVisibility();

    const avisarCb = el("input", { type: "checkbox", id: "avisar", name: "avisar" });
    const avisar = el("label", { class: "field", style: "flex-direction:row;align-items:center;gap:8px" },
      avisarCb,
      el("span", { class: "field-label", style: "margin:0" }, GESTAO.materiais.avisar),
    );

    const submit = el("button", { type: "submit", class: "btn btn-primary" }, GESTAO.materiais.salvar);
    const cancel = el("a", { class: "btn btn-secondary", href: "#/gestao/materiais" }, SISTEMA.cancelar);

    const form = el("form", { class: "form-page", novalidate: true },
      el("div", { class: "form-grid" },
        emp.node,
        cat.node,
        el("div", { class: "form-row-full" }, nome.node),
        el("div", { class: "form-row-full" }, arquivo.node),
        dataUpd.node,
        mesWrap,
        el("div", { class: "form-row-full" }, avisar),
      ),
      el("div", { class: "form-actions" }, submit, cancel),
    );

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let valid = true;
      for (const f of [emp, cat, nome, arquivo]) {
        if (!f.getValue()) { f.setError(SISTEMA.campoObrigatorio); valid = false; } else f.clearError();
      }
      if (cat.getValue() === "fotos" && !mes.getValue()) {
        mes.setError("Informe o mês de referência."); valid = false;
      } else mes.clearError();
      if (!valid) return;
      submit.disabled = true;
      try {
        const payload = {
          empreendimentoId: emp.getValue(),
          categoriaId: cat.getValue(),
          nome: nome.getValue(),
          arquivo: arquivo.getValue(),
          updatedAt: dataUpd.getValue() ? new Date(dataUpd.getValue()).toISOString() : new Date().toISOString(),
          mesReferencia: cat.getValue() === "fotos" ? mes.getValue() : null,
        };
        if (isEdit) await materiais.atualizar(params.id, payload);
        else        await materiais.criar(payload);
        showSuccess(avisarCb.checked ? GESTAO.materiais.confirmacaoComAviso : GESTAO.materiais.confirmacao);
        location.hash = "#/gestao/materiais";
      } catch (err) {
        showError(mensagemErro(err, SISTEMA.naoFoiPossivelSalvar));
        submit.disabled = false;
      }
    });

    page.replaceChildren(gestaoTabs(),
      el("div", { class: "page-header" }, el("h1", { class: "page-title" }, isEdit ? "Editar material" : GESTAO.materiais.novo)),
      form,
    );
  })();

  return page;
}
