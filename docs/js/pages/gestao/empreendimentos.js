/** Gestão → Empreendimentos (lista + form). */

import { el, normalize } from "../../utils/dom.js";
import { icon } from "../../ui/icons.js";
import { gestaoTabs } from "../../ui/gestao-tabs.js";
import { toolbar } from "../../ui/toolbar.js";
import { dataTable } from "../../ui/data-table.js";
import { field } from "../../ui/field.js";
import { confirmDialog } from "../../ui/confirm-dialog.js";
import { showError, showSuccess } from "../../ui/toast.js";
import { GESTAO, SISTEMA, EMPREENDIMENTO, SELOS, mensagemErro } from "../../config/copy.js";
import { ETAPAS_OBRA } from "../../config/constants.js";
import { progressBar, etapaBox } from "../../ui/status-obra.js";
import { formatLocal } from "../../utils/format.js";
import { getState } from "../../state/store.js";
import { nomeLinha } from "../../mock/linhas.js";
import { empreendimentos } from "../../services/gestao.js";

// ---------- LISTA ----------

export function renderGestaoEmpreendimentos() {
  const canEdit = getState().session?.permissions?.empreendimentos === "editar";

  const tableSlot = el("div", null);
  const tb = toolbar({
    searchPlaceholder: "Buscar empreendimento",
    primaryLabel: canEdit ? GESTAO.empreendimentos.novo : null,
    primaryHref: canEdit ? "#/gestao/empreendimentos/novo" : null,
    onSearch: (v) => refresh(v),
  });

  const page = el("section", { class: "gestao" },
    gestaoTabs(),
    el("div", { class: "page-header" },
      el("h1", { class: "page-title" }, GESTAO.menu.empreendimentos),
    ),
    tb,
    tableSlot,
  );

  const state = { busca: "", data: [] };

  async function refresh(busca) {
    if (busca !== undefined) state.busca = busca;
    tableSlot.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.carregando));
    try {
      let data = await empreendimentos.listar();
      if (state.busca) {
        const q = normalize(state.busca);
        data = data.filter((e) => normalize(e.nome).includes(q) || normalize(e.bairro).includes(q));
      }
      state.data = data;
      render();
    } catch {
      tableSlot.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.naoFoiPossivelCarregar));
    }
  }

  function render() {
    tableSlot.replaceChildren(
      dataTable({
        columns: [
          { key: "nome", label: "Nome" },
          { key: "linha", label: "Linha", render: (r) => nomeLinha(r.linhaId) || "—" },
          { key: "local", label: "Bairro / Cidade", render: (r) => formatLocal(r.bairro, r.cidade) },
          { key: "status", label: "Status", render: (r) => statusBadge(r.status) },
        ],
        rows: state.data,
        emptyMessage: state.busca
          ? "Nenhum empreendimento encontrado."
          : "Nenhum empreendimento cadastrado.",
        actionsRenderer: (r) => rowActions(r, canEdit, async (action, row) => {
          if (action === "toggle") {
            const q = row.status === "ativo"
              ? confirmDialog({
                  title: `Desativar ${row.nome}?`,
                  message: GESTAO.empreendimentos.ajudaStatus,
                  confirmLabel: "Desativar",
                })
              : Promise.resolve(true);
            if (!(await q)) return;
            try {
              await empreendimentos.atualizar(row.id, { status: row.status === "ativo" ? "inativo" : "ativo" });
              showSuccess(row.status === "ativo" ? "Empreendimento desativado." : "Empreendimento ativado.");
              refresh();
            } catch (err) { showError(mensagemErro(err, SISTEMA.naoFoiPossivelAtualizar)); }
          }
        }),
      }),
    );
  }

  refresh();
  return page;
}

function statusBadge(status) {
  return status === "ativo"
    ? el("span", { class: "badge badge-success" }, "Ativo")
    : el("span", { class: "badge badge-neutral" }, "Inativo");
}

function rowActions(row, canEdit, onAction) {
  if (!canEdit) return el("span", null);
  return el("div", { style: "display:flex;gap:8px;flex-wrap:wrap" },
    el("a", { class: "btn btn-ghost btn-sm", href: `#/gestao/empreendimentos/${row.id}/editar` }, "Editar"),
    el("button", { type: "button", class: "btn btn-ghost btn-sm", onclick: () => onAction("toggle", row) },
      row.status === "ativo" ? "Desativar" : "Ativar"),
  );
}

// ---------- FORM ----------

export function renderGestaoEmpreendimentoForm(params) {
  const isEdit = !!params.id;
  const page = el("section", { class: "gestao" },
    gestaoTabs(),
    el("div", { class: "page-header" },
      el("h1", { class: "page-title" }, isEdit ? "Editar empreendimento" : GESTAO.empreendimentos.novo),
    ),
    el("div", { class: "data-empty" }, SISTEMA.carregando),
  );

  (async () => {
    let initial = {};
    if (isEdit) {
      try { initial = await empreendimentos.obter(params.id); }
      catch { page.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.naoFoiPossivelCarregar)); return; }
    }
    const form = buildForm(initial, isEdit, params.id);
    page.replaceChildren(gestaoTabs(),
      el("div", { class: "page-header" },
        el("h1", { class: "page-title" }, isEdit ? "Editar empreendimento" : GESTAO.empreendimentos.novo),
      ),
      form,
    );
  })();

  return page;
}

function buildForm(initial, isEdit, id) {
  const C = GESTAO.empreendimentos.campos;
  const nome = field({ label: C.nome, name: "nome", required: true, value: initial.nome || "" });
  const linha = selectField(C.linha, "linhaId", initial.linhaId, [
    { value: "invest",  label: "FAJ Invest" },
    { value: "level",   label: "FAJ Level" },
    { value: "realiza", label: "FAJ Realiza" },
  ], true);
  const bairro = field({ label: C.bairroCidade, name: "bairro", value: `${initial.bairro || ""}${initial.cidade ? ", " + initial.cidade : ""}`, required: true, hint: "Ex.: Redentora, São José do Rio Preto" });
  const capa = field({ label: C.imagemCapa, name: "capa", value: initial.capa || "", hint: "URL da imagem ou data URI" });
  const sobre = textareaField(C.sobre, "sobre", initial.sobre || "");
  const obraIni = initial.obra || {};
  const situacao = selectField(C.situacao, "situacao", initial.situacao || "", [
    { value: "lancamento", label: SELOS.lancamento },
    { value: "pre_lancamento", label: SELOS.pre_lancamento },
    { value: "em_obras", label: EMPREENDIMENTO.statusObra.situacoes.em_obras },
  ], false);
  const etapas = ETAPAS_OBRA.map((k) => ({ key: k, ...campoPercentual(EMPREENDIMENTO.statusObra.etapas[k], `obra-${k}`, obraIni.etapas?.[k], "anel") }));
  const avanco = campoPercentual(C.avancoGeral, "obra-avanco", obraIni.avancoGeral, "barra");
  const dataObra = field({ type: "date", label: C.dataObra, name: "obraAtualizadoEm", value: obraIni.atualizadoEm || "" });
  const previsao = field({ type: "date", label: C.previsao, name: "previsaoEntrega", value: initial.previsaoEntrega || "" });
  const status = selectField(C.status, "status", initial.status || "ativo", [
    { value: "ativo", label: "Ativo" },
    { value: "inativo", label: "Inativo" },
  ], true, GESTAO.empreendimentos.ajudaStatus);

  const submit = el("button", { type: "submit", class: "btn btn-primary" }, GESTAO.empreendimentos.salvar);
  const cancel = el("a", { class: "btn btn-secondary", href: "#/gestao/empreendimentos" }, SISTEMA.cancelar);

  const form = el("form", { class: "form-page", novalidate: true },
    el("div", { class: "form-grid" },
      el("div", { class: "form-row-full" }, nome.node),
      linha.node,
      status.node,
      el("div", { class: "form-row-full" }, bairro.node),
      el("div", { class: "form-row-full" }, capa.node),
      el("div", { class: "form-row-full" }, sobre.node),
      situacao.node,
      previsao.node,
      el("div", { class: "form-row-full" }, el("h2", { class: "obra-campos-titulo" }, C.obra)),
      ...etapas.map((e) => el("div", { class: "form-row-full" }, e.node)),
      el("div", { class: "form-row-full" }, avanco.node),
      dataObra.node,
    ),
    el("div", { class: "form-actions" }, submit, cancel),
  );

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let valid = true;
    for (const f of [nome, linha, bairro, status]) {
      if (!f.getValue()) { f.setError(SISTEMA.campoObrigatorio); valid = false; } else f.clearError();
    }
    for (const f of [...etapas, avanco]) {
      if (!f.isValid()) { f.setError(SISTEMA.percentualInvalido); valid = false; } else f.clearError();
    }
    if (!valid) return;
    submit.disabled = true;
    try {
      const [bairroVal, cidadeVal] = (bairro.getValue() || "").split(",").map((s) => s.trim());
      const payload = {
        nome: nome.getValue(),
        linhaId: linha.getValue(),
        bairro: bairroVal || "",
        cidade: cidadeVal || "",
        uf: "SP",
        capa: capa.getValue(),
        sobre: sobre.getValue(),
        situacao: situacao.getValue() || null,
        obra: montarObra(etapas, avanco, dataObra.getValue()),
        previsaoEntrega: previsao.getValue() || null,
        status: status.getValue(),
      };
      if (isEdit) await empreendimentos.atualizar(id, payload);
      else        await empreendimentos.criar(payload);
      showSuccess(GESTAO.empreendimentos.confirmacao);
      location.hash = "#/gestao/empreendimentos";
    } catch (err) {
      showError(mensagemErro(err, SISTEMA.naoFoiPossivelSalvar));
      submit.disabled = false;
    }
  });

  return form;
}

// ---------- utilidades locais de form (select/textarea) ----------

export function selectField(label, name, value, options, required, hint) {
  const id = `fld-${name}-${Math.random().toString(36).slice(2, 7)}`;
  const select = el("select", { id, name, class: "field-select" },
    el("option", { value: "" }, SISTEMA.selecioneOpcao),
    ...options.map((o) => el("option", { value: o.value, selected: value === o.value ? true : null }, o.label)),
  );
  const hintNode = hint ? el("p", { class: "field-hint" }, hint) : null;
  const errorNode = el("p", { class: "field-error", role: "alert", hidden: true });
  const node = el("div", { class: "field" },
    el("label", { class: "field-label", for: id }, label + (required ? "" : "")),
    select,
    hintNode,
    errorNode,
  );
  return {
    node,
    input: select,
    getValue: () => select.value,
    setError: (msg) => { node.setAttribute("data-invalid", "true"); errorNode.textContent = msg; errorNode.hidden = false; },
    clearError: () => { node.setAttribute("data-invalid", "false"); errorNode.hidden = true; },
  };
}

export function textareaField(label, name, value) {
  const id = `fld-${name}-${Math.random().toString(36).slice(2, 7)}`;
  const area = el("textarea", { id, name, class: "field-textarea", rows: 4 }, value || "");
  const errorNode = el("p", { class: "field-error", role: "alert", hidden: true });
  const node = el("div", { class: "field" },
    el("label", { class: "field-label", for: id }, label),
    area,
    errorNode,
  );
  return {
    node, input: area,
    getValue: () => area.value,
    setError: (msg) => { node.setAttribute("data-invalid", "true"); errorNode.textContent = msg; errorNode.hidden = false; },
    clearError: () => { node.setAttribute("data-invalid", "false"); errorNode.hidden = true; },
  };
}

// ---------- status da obra ----------

/** "32,08" ou "32.08" → 32.08; vazio → null; inválido → NaN. */
function parsePercentual(txt) {
  const t = String(txt || "").trim();
  if (!t) return null;
  if (!/^\d{1,3}([.,]\d{1,2})?$/.test(t)) return NaN;
  const n = Number(t.replace(",", "."));
  return n >= 0 && n <= 100 ? n : NaN;
}

/** Campo de percentual com a prévia da barra ao lado. */
function campoPercentual(label, name, valor, previa) {
  const inicial = typeof valor === "number" ? String(valor.toFixed(2)).replace(".", ",") : "";
  const f = field({ label, name, value: inicial, inputmode: "decimal", placeholder: "0,00" });
  const inicialNum = typeof valor === "number" ? valor : 0;
  const prev = previa === "anel"
    ? etapaBox(label, inicialNum, { animate: false })
    : progressBar(inicialNum, label, { animate: false });
  f.input.addEventListener("input", () => {
    const n = parsePercentual(f.getValue());
    prev.set(Number.isFinite(n) ? n : 0);
    if (Number.isFinite(n) || n === null) f.clearError();
  });
  return {
    ...f,
    node: el("div", { class: "obra-campo" }, f.node, el("div", { class: previa === "anel" ? "obra-campo-previa" : "obra-campo-previa obra-campo-previa-barra", "aria-hidden": "true" }, prev)),
    isValid: () => !Number.isNaN(parsePercentual(f.getValue())),
    getNumber: () => parsePercentual(f.getValue()),
  };
}

function montarObra(etapas, avanco, atualizadoEm) {
  const valores = Object.fromEntries(etapas.map((e) => [e.key, e.getNumber()]));
  const geral = avanco.getNumber();
  const vazio = Object.values(valores).every((v) => v === null) && geral === null;
  if (vazio) return null;
  return { etapas: valores, avancoGeral: geral, atualizadoEm: atualizadoEm || null };
}
