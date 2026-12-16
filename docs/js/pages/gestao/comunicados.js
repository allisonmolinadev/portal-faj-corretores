/** Gestão → Comunicados. */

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
import { comunicados, catalogos } from "../../services/gestao.js";

export function renderGestaoComunicadosPainel() {
  const canEdit = getState().session?.permissions?.comunicados === "editar";
  const tableSlot = el("div", null);
  const tb = toolbar({
    searchPlaceholder: "Buscar comunicado",
    primaryLabel: canEdit ? GESTAO.comunicados.novo : null,
    primaryHref: canEdit ? "#/gestao/comunicados/novo" : null,
    onSearch: (v) => refresh(v),
  });

  const page = el("section", { class: "gestao" },
    gestaoTabs(),
    el("div", { class: "page-header" }, el("h1", { class: "page-title" }, GESTAO.menu.comunicados)),
    tb,
    tableSlot,
  );
  const state = { busca: "", data: [] };

  async function refresh(busca) {
    if (busca !== undefined) state.busca = busca;
    tableSlot.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.carregando));
    try {
      let data = await comunicados.listar();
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
        { key: "categoria", label: "Categoria" },
        { key: "importancia", label: "Importância", render: (r) => importanciaBadge(r.importancia) },
        { key: "publ", label: "Publicado em", render: (r) => formatDate(r.publishedAt) },
        { key: "sai", label: "Sai do ar em", render: (r) => r.saiDoArEm ? formatDate(r.saiDoArEm) : "—" },
      ],
      rows: state.data,
      emptyMessage: state.busca ? "Nenhum comunicado encontrado." : "Nenhum comunicado cadastrado.",
      actionsRenderer: (r) => canEdit
        ? el("a", { class: "btn btn-ghost btn-sm", href: `#/gestao/comunicados/${r.id}/editar` }, "Editar")
        : el("span", null),
    }));
  }

  refresh();
  return page;
}

function importanciaBadge(imp) {
  if (imp === "critico")    return el("span", { class: "badge badge-danger" }, "Crítico");
  if (imp === "importante") return el("span", { class: "badge badge-warning" }, "Importante");
  return el("span", { class: "badge badge-neutral" }, "Normal");
}

const CATS = ["Comercial", "Obra", "Eventos", "Institucional"];

export function renderGestaoComunicadoForm(params) {
  const isEdit = !!params.id;
  const page = el("section", { class: "gestao" },
    gestaoTabs(),
    el("div", { class: "page-header" }, el("h1", { class: "page-title" }, isEdit ? "Editar comunicado" : GESTAO.comunicados.novo)),
    el("div", { class: "data-empty" }, SISTEMA.carregando),
  );

  (async () => {
    const cats = await catalogos();
    let initial = {};
    if (isEdit) {
      try { initial = await comunicados.obter(params.id); }
      catch { page.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.naoFoiPossivelCarregar)); return; }
    }

    const C = GESTAO.comunicados.campos;
    const titulo = field({ label: C.titulo, name: "titulo", required: true, value: initial.titulo || "" });
    const categoria = selectField(C.categoria, "categoria", initial.categoria, CATS.map((c) => ({ value: c, label: c })), true);
    const texto = textareaField(C.texto, "texto", initial.texto || "");
    const anexo = field({ label: C.anexo, name: "anexo", value: initial.anexo || "" });
    const importancia = selectField(C.importancia, "importancia", initial.importancia || "normal", [
      { value: "normal", label: "Normal" },
      { value: "importante", label: "Importante" },
      { value: "critico", label: "Crítico (pede confirmação de leitura)" },
    ], true);
    const enviarPara = selectField(C.enviarPara, "enviarPara", Array.isArray(initial.enviarPara) ? "escolher" : "todas", [
      { value: "todas", label: "Todas as imobiliárias" },
      { value: "escolher", label: "Escolher imobiliárias" },
    ], true);
    const saiDoAr = field({ type: "date", label: C.saiDoArEm, name: "saiDoArEm", value: (initial.saiDoArEm || "").slice(0, 10) });

    // Lista de imobiliárias (checkboxes) visível só quando "Escolher"
    const selecionadas = new Set(Array.isArray(initial.enviarPara) ? initial.enviarPara : []);
    const imobsList = el("div", { class: "form-row-full" });
    imobsList.appendChild(el("label", { class: "field-label" }, "Imobiliárias"));
    const checks = cats.imobiliarias.map((im) => {
      const cb = el("input", { type: "checkbox", value: im.id, checked: selecionadas.has(im.id) ? true : null });
      return el("label", { style: "display:flex;align-items:center;gap:8px;padding:6px 0" }, cb, el("span", null, im.nome));
    });
    const imobsBox = el("div", null, ...checks);
    imobsList.appendChild(imobsBox);

    function updateVisibility() {
      imobsList.hidden = enviarPara.getValue() !== "escolher";
    }
    enviarPara.input.addEventListener("change", updateVisibility);
    updateVisibility();

    const submit = el("button", { type: "submit", class: "btn btn-primary" }, GESTAO.comunicados.publicar);
    const cancel = el("a", { class: "btn btn-secondary", href: "#/gestao/comunicados" }, SISTEMA.cancelar);

    const form = el("form", { class: "form-page", novalidate: true },
      el("div", { class: "form-grid" },
        el("div", { class: "form-row-full" }, titulo.node),
        categoria.node,
        importancia.node,
        el("div", { class: "form-row-full" }, texto.node),
        el("div", { class: "form-row-full" }, anexo.node),
        enviarPara.node,
        saiDoAr.node,
        imobsList,
      ),
      el("div", { class: "form-actions" }, submit, cancel),
    );

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let valid = true;
      for (const f of [titulo, categoria, texto, importancia, enviarPara]) {
        if (!f.getValue()) { f.setError(SISTEMA.campoObrigatorio); valid = false; } else f.clearError();
      }
      if (!valid) return;
      let enviar = "todas";
      if (enviarPara.getValue() === "escolher") {
        const ids = checks.map((lbl) => lbl.querySelector("input")).filter((x) => x.checked).map((x) => x.value);
        if (ids.length === 0) { showError("Escolha pelo menos uma imobiliária."); return; }
        enviar = ids;
      }
      submit.disabled = true;
      try {
        const payload = {
          titulo: titulo.getValue(),
          categoria: categoria.getValue(),
          texto: texto.getValue(),
          anexo: anexo.getValue() || null,
          importancia: importancia.getValue(),
          enviarPara: enviar,
          saiDoArEm: saiDoAr.getValue() ? new Date(saiDoAr.getValue() + "T23:59:59").toISOString() : null,
        };
        if (isEdit) await comunicados.atualizar(params.id, payload);
        else        await comunicados.criar(payload);
        showSuccess(GESTAO.comunicados.confirmacao);
        location.hash = "#/gestao/comunicados";
      } catch (err) {
        showError(mensagemErro(err, SISTEMA.naoFoiPossivelPublicar));
        submit.disabled = false;
      }
    });

    page.replaceChildren(gestaoTabs(),
      el("div", { class: "page-header" }, el("h1", { class: "page-title" }, isEdit ? "Editar comunicado" : GESTAO.comunicados.novo)),
      form,
    );
  })();

  return page;
}
