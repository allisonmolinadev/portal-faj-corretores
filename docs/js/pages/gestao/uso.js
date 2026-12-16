/** Gestão → Uso do portal. */

import { el } from "../../utils/dom.js";
import { icon } from "../../ui/icons.js";
import { gestaoTabs } from "../../ui/gestao-tabs.js";
import { selectField } from "./empreendimentos.js";
import { GESTAO, SISTEMA, mensagemErro } from "../../config/copy.js";
import { formatDate, formatRelative } from "../../utils/format.js";
import { painel } from "../../services/uso.js";
import { LINHAS } from "../../mock/linhas.js";

export function renderGestaoUso() {
  const content = el("div", { class: "uso" });
  const page = el("section", { class: "gestao" },
    gestaoTabs(),
    el("div", { class: "page-header" },
      el("h1", { class: "page-title" }, GESTAO.menu.uso),
      el("p", { class: "page-sub" }, "Veja quem está acessando, quem não está e quais materiais estão sendo baixados."),
    ),
    content,
  );

  const state = { periodo: "30", imobiliaria: "todas", linha: "todas", empreendimento: "todos", data: null, cats: null };

  function filtros() {
    const row = el("div", { class: "uso-filtros" });
    const periodo = selectField("Período", "periodo", state.periodo, [
      { value: "7",  label: GESTAO.uso.periodo[0] },
      { value: "30", label: GESTAO.uso.periodo[1] },
      { value: "90", label: GESTAO.uso.periodo[2] },
    ], true);
    const imobs = (state.cats?.imobiliarias || []).map((i) => ({ value: i.id, label: i.nome }));
    const imob = selectField("Imobiliária", "imobiliaria", state.imobiliaria, [{ value: "todas", label: "Todas" }, ...imobs], true);
    const linha = selectField("Linha", "linha", state.linha, [{ value: "todas", label: "Todas" }, ...LINHAS.map((l) => ({ value: l.id, label: l.nome }))], true);
    const emps = (state.cats?.empreendimentos || []).map((e) => ({ value: e.id, label: e.nome }));
    const emp = selectField("Empreendimento", "empreendimento", state.empreendimento, [{ value: "todos", label: "Todos" }, ...emps], true);

    for (const f of [periodo, imob, linha, emp]) {
      f.input.addEventListener("change", () => {
        state.periodo = periodo.getValue();
        state.imobiliaria = imob.getValue();
        state.linha = linha.getValue();
        state.empreendimento = emp.getValue();
        refresh();
      });
    }

    row.append(periodo.node, imob.node, linha.node, emp.node);
    return row;
  }

  async function refresh() {
    content.replaceChildren(el("div", { class: "data-empty" }, SISTEMA.carregando));
    try {
      const [data, catsResp] = await Promise.all([
        painel({ periodo: state.periodo, imobiliaria: state.imobiliaria, linha: state.linha, empreendimento: state.empreendimento }),
        state.cats ? Promise.resolve(state.cats) : import("../../services/gestao.js").then((m) => m.catalogos()),
      ]);
      state.data = data;
      state.cats = catsResp;
      renderAll();
    } catch (err) {
      content.replaceChildren(el("div", { class: "data-empty" }, mensagemErro(err)));
    }
  }

  function renderAll() {
    const d = state.data;
    if (!d) { content.replaceChildren(el("div", { class: "data-empty" }, mensagemErro())); return; }
    const I = GESTAO.uso.indicadores;
    const total = d.indicadores.totalCorretores;
    const pct = total > 0 ? Math.round((d.indicadores.corretoresAtivos / total) * 100) : 0;

    content.replaceChildren(
      filtros(),

      // Indicadores principais
      el("div", { class: "uso-indicadores" },
        statCard("primary", I.corretoresAtivos.nome, `${d.indicadores.corretoresAtivos}/${total}`, `${pct}% do escopo — ${I.corretoresAtivos.descricao}`),
        statCard(null, I.nuncaAcessaram.nome, d.indicadores.nuncaAcessaramCount, I.nuncaAcessaram.descricao),
        statCard(null, I.sem15Dias.nome, d.indicadores.sem15DiasCount, I.sem15Dias.descricao),
        statCard(null, I.maisBaixados.nome, d.maisBaixados.length, I.maisBaixados.descricao),
      ),

      // Blocos em grid
      el("div", { class: "uso-grid" },
        blocoBarras("Mais baixados", I.maisBaixados.descricao, d.maisBaixados.map((r) => ({
          label: r.materialNome,
          sub: r.empreendimentoNome,
          value: r.downloads,
          max: Math.max(1, ...d.maisBaixados.map((x) => x.downloads)),
        }))),
        blocoLista("Sem download", I.semDownload.descricao, d.semDownload.map((r) => ({
          nome: r.materialNome,
          sub: r.empreendimentoNome,
          tag: "—",
        }))),
        blocoLista("Nunca acessaram", I.nuncaAcessaram.descricao, d.nuncaAcessaram.map((r) => ({
          nome: r.nome,
          sub: r.email + " · " + (r.imobiliariaNome || ""),
          tag: "sem acesso",
        }))),
        blocoLista("Sem acesso há 15 dias", I.sem15Dias.descricao, d.sem15Dias.map((r) => ({
          nome: r.nome,
          sub: r.email + " · " + (r.imobiliariaNome || ""),
          tag: r.lastLoginAt ? formatRelative(r.lastLoginAt) : "—",
        }))),
        blocoCobertura("Versão mais recente", I.versaoMaisRecente.descricao, d.versaoMaisRecente),
        blocoComunicados("Leitura de comunicados", I.leituraComunicados.descricao, d.leituraComunicados),
      ),

      d.imobsSemAcesso.length > 0
        ? blocoLista("Imobiliárias sem acesso no período", "Nenhum corretor da imobiliária entrou no portal no recorte atual.", d.imobsSemAcesso.map((i) => ({
            nome: i.nome,
            sub: "sem acesso no período",
            tag: "",
          })))
        : null,
    );
  }

  refresh();
  return page;
}

// ---------- helpers ----------

function statCard(variant, titulo, value, desc) {
  return el("div", { class: "uso-stat" + (variant === "primary" ? " uso-stat-primary" : "") },
    el("span", { class: "uso-stat-eyebrow" }, titulo),
    el("div", { class: "uso-stat-value" }, String(value ?? 0)),
    el("p", { class: "uso-stat-desc" }, desc),
  );
}

function blocoWrap(titulo, desc, body, eyebrow = "Lista") {
  return el("section", { class: "uso-bloco" },
    el("div", { class: "uso-bloco-head" },
      el("div", null,
        el("div", { class: "uso-bloco-eyebrow" }, eyebrow),
        el("h3", { class: "uso-bloco-titulo" }, titulo),
      ),
      el("p", { class: "uso-bloco-desc" }, desc),
    ),
    el("div", { class: "uso-bloco-body" }, body),
  );
}

function blocoBarras(titulo, desc, items) {
  if (items.length === 0) return blocoWrap(titulo, desc, el("p", { class: "uso-bloco-desc" }, SISTEMA.nenhumItem), "Ranking");
  const list = el("ul", null, ...items.map((it) =>
    el("li", null,
      el("div", { class: "uso-bar" },
        el("div", { class: "uso-bar-label" },
          el("span", { style: "font-weight:var(--weight-semibold)" }, it.label),
          it.sub ? el("span", { class: "uso-row-sub" }, it.sub) : null,
        ),
        el("div", { class: "uso-bar-count" }, String(it.value)),
        el("div", { class: "uso-bar-track" },
          el("div", { class: "uso-bar-fill", style: `width:${Math.round((it.value / it.max) * 100)}%` }),
        ),
      ),
    ),
  ));
  return blocoWrap(titulo, desc, list, "Ranking");
}

function blocoLista(titulo, desc, items) {
  if (items.length === 0) return blocoWrap(titulo, desc, el("p", { class: "uso-bloco-desc" }, SISTEMA.nenhumItem), "Lista");
  const list = el("ul", null, ...items.map((it) =>
    el("li", null,
      el("div", { class: "uso-row" },
        el("div", null,
          el("div", { class: "uso-row-nome" }, it.nome),
          it.sub ? el("div", { class: "uso-row-sub" }, it.sub) : null,
        ),
        it.tag ? el("span", { class: "badge badge-neutral" }, it.tag) : null,
      ),
    ),
  ));
  return blocoWrap(titulo, desc, list, "Lista");
}

function blocoCobertura(titulo, desc, items) {
  if (!items || items.length === 0) return blocoWrap(titulo, desc, el("p", { class: "uso-bloco-desc" }, SISTEMA.nenhumItem), "Cobertura");
  const list = el("ul", null, ...items.slice(0, 8).map((r) => {
    const pct = r.totalCorretoresEscopo > 0 ? Math.round((r.corretoresComVersaoAtual / r.totalCorretoresEscopo) * 100) : 0;
    return el("li", null,
      el("div", { class: "uso-bar" },
        el("div", { class: "uso-bar-label" },
          el("span", { style: "font-weight:var(--weight-semibold)" }, r.materialNome),
          el("span", { class: "uso-row-sub" }, `${r.corretoresComVersaoAtual}/${r.totalCorretoresEscopo} baixaram a versão atual`),
        ),
        el("div", { class: "uso-cover-pct" }, `${pct}%`),
        el("div", { class: "uso-bar-track" },
          el("div", { class: "uso-bar-fill", style: `width:${pct}%` }),
        ),
      ),
    );
  }));
  return blocoWrap(titulo, desc, list, "Cobertura");
}

function blocoComunicados(titulo, desc, items) {
  if (!items || items.length === 0) return blocoWrap(titulo, desc, el("p", { class: "uso-bloco-desc" }, SISTEMA.nenhumItem), "Leitura");
  const list = el("ul", null, ...items.map((r) => {
    const confirmPct = r.visualizou > 0 ? Math.round((r.confirmou / r.visualizou) * 100) : 0;
    return el("li", null,
      el("div", { class: "uso-row" },
        el("div", null,
          el("div", { class: "uso-row-nome" }, r.titulo),
          el("div", { class: "uso-row-sub" }, `${r.visualizou} visualizações · ${r.confirmou} confirmações`),
        ),
        r.requerConfirmacao
          ? el("span", { class: "badge badge-warning" }, `${confirmPct}% confirmado`)
          : el("span", { class: "badge badge-info" }, `${r.visualizou}`),
      ),
    );
  }));
  return blocoWrap(titulo, desc, list, "Leitura");
}
