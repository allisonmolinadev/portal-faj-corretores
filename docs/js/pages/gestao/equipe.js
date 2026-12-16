/** Gestão → Equipe e permissões (matriz módulo × permissão). */

import { el, normalize } from "../../utils/dom.js";
import { gestaoTabs } from "../../ui/gestao-tabs.js";
import { toolbar } from "../../ui/toolbar.js";
import { dataTable } from "../../ui/data-table.js";
import { field } from "../../ui/field.js";
import { selectField } from "./empreendimentos.js";
import { confirmDialog } from "../../ui/confirm-dialog.js";
import { showError, showSuccess } from "../../ui/toast.js";
import { GESTAO, SISTEMA, mensagemErro } from "../../config/copy.js";
import { PERMS, GESTAO_MODULOS } from "../../config/constants.js";
import { getState } from "../../state/store.js";
import { equipe } from "../../services/gestao.js";

const MODULO_LABEL = {
  empreendimentos: "Empreendimentos",
  materiais: "Materiais",
  comunicados: "Comunicados",
  agenda: "Agenda",
  imobiliarias: "Imobiliárias e corretores",
  equipe: "Equipe e permissões",
  uso: "Uso do portal",
};

const PERM_OPTS = [
  { value: PERMS.SEM_ACESSO, label: GESTAO.equipe.opcoesPerm[0] },
  { value: PERMS.VER,        label: GESTAO.equipe.opcoesPerm[1] },
  { value: PERMS.EDITAR,     label: GESTAO.equipe.opcoesPerm[2] },
];

const PERFIS_BASE = [
  { value: "admin",            label: GESTAO.equipe.perfisBase[0] },
  { value: "gestor_comercial", label: GESTAO.equipe.perfisBase[1] },
  { value: "marketing",        label: GESTAO.equipe.perfisBase[2] },
];

function defaultPermissionsFromBase(base) {
  if (base === "admin") {
    return Object.fromEntries(GESTAO_MODULOS.map((m) => [m, PERMS.EDITAR]));
  }
  if (base === "gestor_comercial") {
    return {
      empreendimentos: PERMS.VER, materiais: PERMS.VER,
      comunicados: PERMS.EDITAR, agenda: PERMS.EDITAR,
      imobiliarias: PERMS.EDITAR, equipe: PERMS.SEM_ACESSO, uso: PERMS.EDITAR,
    };
  }
  // marketing
  return {
    empreendimentos: PERMS.EDITAR, materiais: PERMS.EDITAR,
    comunicados: PERMS.EDITAR, agenda: PERMS.EDITAR,
    imobiliarias: PERMS.VER, equipe: PERMS.SEM_ACESSO, uso: PERMS.VER,
  };
}

export function renderGestaoEquipe() {
  const canEdit = getState().session?.permissions?.equipe === "editar";
  const slot = el("div", null);
  const tb = toolbar({
    searchPlaceholder: "Buscar membro",
    primaryLabel: canEdit ? GESTAO.equipe.novo : null,
    primaryHref: canEdit ? "#/gestao/equipe/novo" : null,
    onSearch: (v) => refresh(v),
  });
  const page = el("section", { class: "gestao" },
    gestaoTabs(),
    el("div", { class: "page-header" }, el("h1", { class: "page-title" }, GESTAO.menu.equipe)),
    tb,
    slot,
  );

  const state = { busca: "", data: [] };

  async function refresh(busca) {
    if (busca !== undefined) state.busca = busca;
    slot.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.carregando));
    try {
      let data = await equipe.listar();
      if (state.busca) {
        const q = normalize(state.busca);
        data = data.filter((m) => normalize(m.nome).includes(q) || normalize(m.email).includes(q));
      }
      state.data = data;
      render();
    } catch { slot.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.naoFoiPossivelCarregar)); }
  }

  function render() {
    slot.replaceChildren(dataTable({
      columns: [
        { key: "nome", label: "Nome" },
        { key: "email", label: "E-mail" },
        { key: "perfil", label: "Perfil-base", render: (r) => PERFIS_BASE.find((p) => p.value === r.perfilBase)?.label || r.perfilBase },
        { key: "status", label: "Status", render: (r) => r.status === "ativo" ? el("span", { class: "badge badge-success" }, "Ativo") : el("span", { class: "badge badge-neutral" }, "Desativado") },
      ],
      rows: state.data,
      emptyMessage: state.busca ? "Nenhum membro encontrado." : "Nenhum membro cadastrado.",
      actionsRenderer: (r) => canEdit ? el("div", { style: "display:flex;gap:8px" },
        el("a", { class: "btn btn-ghost btn-sm", href: `#/gestao/equipe/${r.id}/editar` }, "Editar"),
        el("button", { type: "button", class: "btn btn-ghost btn-sm", onclick: async () => {
          const ok = await confirmDialog({ title: GESTAO.imobiliarias.desativarPergunta(r.nome), message: "", confirmLabel: GESTAO.imobiliarias.desativarAcesso, cancelLabel: GESTAO.imobiliarias.cancelar });
          if (!ok) return;
          try { await equipe.desativar(r.id); showSuccess(GESTAO.imobiliarias.acessoDesativado); refresh(); }
          catch (err) { showError(mensagemErro(err)); }
        } }, r.status === "ativo" ? "Desativar" : "Reativar"),
      ) : el("span", null),
    }));
  }

  refresh();
  return page;
}

export function renderGestaoEquipeForm(params) {
  const isEdit = !!params.id;
  const page = el("section", { class: "gestao" },
    gestaoTabs(),
    el("div", { class: "page-header" }, el("h1", { class: "page-title" }, isEdit ? "Editar membro" : GESTAO.equipe.novo)),
    el("div", { class: "data-empty" }, SISTEMA.carregando),
  );

  (async () => {
    let initial = { permissions: defaultPermissionsFromBase("marketing"), perfilBase: "marketing" };
    if (isEdit) {
      try { initial = await equipe.obter(params.id); }
      catch { page.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.naoFoiPossivelCarregar)); return; }
    }

    const C = GESTAO.equipe.campos;
    const nome = field({ label: C.nome, name: "nome", required: true, value: initial.nome || "" });
    const email = field({ label: C.email, name: "email", required: true, type: "email", value: initial.email || "" });
    const perfilBase = selectField(C.perfilBase, "perfilBase", initial.perfilBase, PERFIS_BASE, true, GESTAO.equipe.ajuda);

    // Matriz de permissões
    const perms = { ...(initial.permissions || defaultPermissionsFromBase(initial.perfilBase)) };
    const matrix = el("div", { class: "perm-matrix" });
    function renderMatrix() {
      matrix.replaceChildren(
        el("label", { class: "field-label" }, "Permissões por módulo"),
        ...GESTAO_MODULOS.map((modKey) =>
          el("div", { class: "perm-row" },
            el("span", { class: "perm-row-nome" }, MODULO_LABEL[modKey] || modKey),
            el("div", { class: "perm-row-opts", role: "group", "aria-label": MODULO_LABEL[modKey] },
              ...PERM_OPTS.map((opt) => {
                const btn = el("button",
                  {
                    type: "button",
                    "aria-pressed": perms[modKey] === opt.value ? "true" : "false",
                  },
                  opt.label,
                );
                btn.addEventListener("click", () => {
                  perms[modKey] = opt.value;
                  renderMatrix();
                });
                return btn;
              }),
            ),
          ),
        ),
      );
    }
    renderMatrix();

    perfilBase.input.addEventListener("change", () => {
      const defaults = defaultPermissionsFromBase(perfilBase.getValue());
      Object.assign(perms, defaults);
      renderMatrix();
    });

    const submit = el("button", { type: "submit", class: "btn btn-primary" },
      isEdit ? "Salvar alterações" : GESTAO.equipe.enviarConvite);
    const cancel = el("a", { class: "btn btn-secondary", href: "#/gestao/equipe" }, SISTEMA.cancelar);

    const form = el("form", { class: "form-page", novalidate: true },
      el("div", { class: "form-grid" },
        el("div", { class: "form-row-full" }, nome.node),
        el("div", { class: "form-row-full" }, email.node),
        el("div", { class: "form-row-full" }, perfilBase.node),
        el("div", { class: "form-row-full" }, matrix),
      ),
      el("div", { class: "form-actions" }, submit, cancel),
    );

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let valid = true;
      for (const f of [nome, email, perfilBase]) { if (!f.getValue()) { f.setError(SISTEMA.campoObrigatorio); valid = false; } else f.clearError(); }
      if (!valid) return;
      submit.disabled = true;
      try {
        const payload = {
          nome: nome.getValue(),
          email: email.getValue(),
          perfilBase: perfilBase.getValue(),
          perfil: perfilBase.getValue(),
          permissions: { ...perms },
        };
        if (isEdit) {
          await equipe.atualizar(params.id, payload);
          showSuccess(GESTAO.equipe.permissoesAtualizadas);
        } else {
          await equipe.enviarConvite(payload);
          showSuccess(GESTAO.imobiliarias.conviteEnviado(email.getValue()));
        }
        location.hash = "#/gestao/equipe";
      } catch (err) { showError(mensagemErro(err, SISTEMA.naoFoiPossivelSalvar)); submit.disabled = false; }
    });

    page.replaceChildren(gestaoTabs(),
      el("div", { class: "page-header" }, el("h1", { class: "page-title" }, isEdit ? "Editar membro" : GESTAO.equipe.novo)),
      form,
    );
  })();

  return page;
}
