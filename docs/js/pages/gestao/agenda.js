/** Gestão → Agenda. Validação do PDF para treinamentos sem imobiliárias convidadas. */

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
import { compromissos, catalogos } from "../../services/gestao.js";

const TIPOS = [
  { value: "treinamento", label: "Treinamento" },
  { value: "plantao",     label: "Plantão" },
  { value: "lancamento",  label: "Lançamento" },
  { value: "evento",      label: "Evento" },
  { value: "prazo",       label: "Prazo" },
];
const LEMBRETES = [
  { value: "1d",   label: "1 dia antes" },
  { value: "1h",   label: "1 hora antes" },
  { value: "none", label: "Sem lembrete" },
];

export function renderGestaoAgendaPainel() {
  const canEdit = getState().session?.permissions?.agenda === "editar";
  const tableSlot = el("div", null);
  const tb = toolbar({
    searchPlaceholder: "Buscar compromisso",
    primaryLabel: canEdit ? GESTAO.agenda.novo : null,
    primaryHref: canEdit ? "#/gestao/agenda/novo" : null,
    onSearch: (v) => refresh(v),
  });

  const page = el("section", { class: "gestao" },
    gestaoTabs(),
    el("div", { class: "page-header" }, el("h1", { class: "page-title" }, GESTAO.menu.agenda)),
    tb,
    tableSlot,
  );
  const state = { busca: "", data: [] };

  async function refresh(busca) {
    if (busca !== undefined) state.busca = busca;
    tableSlot.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.carregando));
    try {
      let data = await compromissos.listar();
      if (state.busca) {
        const q = normalize(state.busca);
        data = data.filter((c) => normalize(c.titulo).includes(q));
      }
      state.data = data;
      render();
    } catch {
      tableSlot.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.naoFoiPossivelCarregar));
    }
  }

  function render() {
    tableSlot.replaceChildren(dataTable({
      columns: [
        { key: "titulo", label: "Título" },
        { key: "tipo", label: "Tipo", render: (r) => TIPOS.find((t) => t.value === r.tipo)?.label || r.tipo },
        { key: "quando", label: "Quando", render: (r) => `${formatDate(r.data)} às ${r.hora}` },
        { key: "local", label: "Local" },
      ],
      rows: state.data,
      emptyMessage: state.busca ? "Nenhum compromisso encontrado." : "Nenhum compromisso cadastrado.",
      actionsRenderer: (r) => canEdit
        ? el("a", { class: "btn btn-ghost btn-sm", href: `#/gestao/agenda/${r.id}/editar` }, "Editar")
        : el("span", null),
    }));
  }

  refresh();
  return page;
}

export function renderGestaoAgendaForm(params) {
  const isEdit = !!params.id;
  const page = el("section", { class: "gestao" },
    gestaoTabs(),
    el("div", { class: "page-header" }, el("h1", { class: "page-title" }, isEdit ? "Editar compromisso" : GESTAO.agenda.novo)),
    el("div", { class: "data-empty" }, SISTEMA.carregando),
  );

  (async () => {
    const cats = await catalogos();
    let initial = {};
    if (isEdit) {
      try { initial = await compromissos.obter(params.id); }
      catch { page.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.naoFoiPossivelCarregar)); return; }
    }

    const C = GESTAO.agenda.campos;
    const tipo = selectField(C.tipo, "tipo", initial.tipo || "treinamento", TIPOS, true);
    const titulo = field({ label: C.titulo, name: "titulo", required: true, value: initial.titulo || "" });
    const dataF = field({ type: "date", label: C.data, name: "data", required: true, value: initial.data || "" });
    const hora = field({ type: "time", label: C.hora, name: "hora", required: true, value: initial.hora || "" });
    const local = field({ label: C.local, name: "localOuLink", value: initial.localOuLink || "" });
    const descricao = textareaField(C.descricao, "descricao", initial.descricao || "");
    const lembrete = selectField(C.lembrete, "lembrete", initial.lembrete || "1d", LEMBRETES, true);

    const selecionadas = new Set(initial.imobiliariasConvidadas || []);
    const imobsList = el("div", { class: "form-row-full" });
    imobsList.appendChild(el("label", { class: "field-label" }, C.imobiliariasConvidadas));
    const checks = cats.imobiliarias.map((im) =>
      el("label", { style: "display:flex;align-items:center;gap:8px;padding:6px 0" },
        el("input", { type: "checkbox", value: im.id, checked: selecionadas.has(im.id) ? true : null }),
        el("span", null, im.nome),
      ),
    );
    imobsList.appendChild(el("div", null, ...checks));
    imobsList.appendChild(el("p", { class: "field-hint" }, "Treinamento exige pelo menos uma imobiliária convidada."));

    const submit = el("button", { type: "submit", class: "btn btn-primary" }, GESTAO.agenda.salvar);
    const cancel = el("a", { class: "btn btn-secondary", href: "#/gestao/agenda" }, SISTEMA.cancelar);

    const form = el("form", { class: "form-page", novalidate: true },
      el("div", { class: "form-grid" },
        tipo.node,
        lembrete.node,
        el("div", { class: "form-row-full" }, titulo.node),
        dataF.node,
        hora.node,
        el("div", { class: "form-row-full" }, local.node),
        el("div", { class: "form-row-full" }, descricao.node),
        imobsList,
      ),
      el("div", { class: "form-actions" }, submit, cancel),
    );

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let valid = true;
      for (const f of [tipo, titulo, dataF, hora, lembrete]) {
        if (!f.getValue()) { f.setError(SISTEMA.campoObrigatorio); valid = false; } else f.clearError();
      }
      if (!valid) return;
      const ids = checks.map((lbl) => lbl.querySelector("input")).filter((x) => x.checked).map((x) => x.value);
      if (tipo.getValue() === "treinamento" && ids.length === 0) {
        showError(GESTAO.agenda.erroImobiliarias);
        return;
      }
      submit.disabled = true;
      try {
        const payload = {
          tipo: tipo.getValue(),
          titulo: titulo.getValue(),
          data: dataF.getValue(),
          hora: hora.getValue(),
          localOuLink: local.getValue(),
          descricao: descricao.getValue(),
          imobiliariasConvidadas: ids,
          lembrete: lembrete.getValue(),
        };
        if (isEdit) await compromissos.atualizar(params.id, payload);
        else        await compromissos.criar(payload);
        showSuccess(GESTAO.agenda.confirmacao);
        location.hash = "#/gestao/agenda";
      } catch (err) {
        showError(mensagemErro(err, SISTEMA.naoFoiPossivelSalvar));
        submit.disabled = false;
      }
    });

    page.replaceChildren(gestaoTabs(),
      el("div", { class: "page-header" }, el("h1", { class: "page-title" }, isEdit ? "Editar compromisso" : GESTAO.agenda.novo)),
      form,
    );
  })();

  return page;
}
