/** Tela 5 — Página do empreendimento. */

import { el } from "../utils/dom.js";
import { icon } from "../ui/icons.js";
import { EMPREENDIMENTO, PRODUTOS, SELOS, ERROS, SISTEMA, mensagemErro } from "../config/copy.js";
import { ERROR_CODES } from "../config/constants.js";
import { formatDate, formatMonthYear, formatLocal } from "../utils/format.js";
import { statusObraBloco, temDadosObra } from "../ui/status-obra.js";
import { nomeLinha } from "../mock/linhas.js";
import { showError, showSuccess } from "../ui/toast.js";
import { renderNotFound } from "./not-found.js";

import * as empSvc    from "../services/empreendimentos.js";
import * as matSvc    from "../services/materiais.js";
import * as fotosSvc  from "../services/fotos-obra.js";
import { pastaNavegavel } from "../ui/file-list.js";
import { ARQUIVOS_POR_PASTA } from "../mock/arquivos.js";

export function renderEmpreendimento(params) {
  const page = el("section", { class: "emp" });
  page.replaceChildren(
    el("div", { class: "placeholder-card", style: "margin:var(--space-7) auto" },
      el("div", { class: "skeleton skeleton-line", style: "width:200px" }),
    ),
  );

  (async () => {
    try {
      const emp = await empSvc.obter(params.id);
      page.replaceChildren(
        backLink(),
        hero(emp),
        anchors(),
        sobreSection(emp),
        await obraSection(emp),
        await materiaisSection(emp),
        avisoUso(),
      );
      setupAnchorsSpy(page);
    } catch (err) {
      if (err?.code === ERROR_CODES.NAO_ENCONTRADO) {
        page.replaceChildren(renderNotFound());
        return;
      }
      page.replaceChildren(
        el("div", { class: "placeholder" },
          el("div", { class: "placeholder-card" },
            el("h2", null, SISTEMA.naoFoiPossivelAbrirDetalhe),
            el("a", { href: "#/produtos", class: "btn btn-primary" }, SISTEMA.voltarPara("Produtos")),
          ),
        ),
      );
    }
  })();

  return page;
}

function backLink() {
  return el("a", { href: "#/produtos", class: "emp-back" },
    icon("arrow_back"),
    el("span", null, "Voltar para " + PRODUTOS.titulo.toLowerCase()),
  );
}

function hero(emp) {
  return el("div", { class: "emp-hero" },
    el("img", { src: emp.capa, alt: "" }),
    el("div", { class: "emp-hero-body" },
      el("div", { class: "emp-hero-badges" },
        el("span", { class: "badge badge-soft" }, nomeLinha(emp.linhaId)),
        SELOS[emp.situacao] ? el("span", { class: `badge badge-${emp.situacao}` }, SELOS[emp.situacao]) : null,
        emp.status === "inativo" ? el("span", { class: "badge badge-neutral" }, "Inativo") : null,
      ),
      el("h1", { class: "emp-hero-titulo" }, emp.nome),
      el("p", { class: "emp-hero-meta" }, `${formatLocal(emp.bairro, emp.cidade)} — ${emp.uf}`),
    ),
  );
}

function anchors() {
  const mk = (id, label) => el("a", { class: "emp-anchor", href: `#/produtos/${currentId()}#sec-${id}`, dataset: { section: id } }, label);
  return el("div", { class: "emp-anchors" },
    el("nav", { class: "emp-anchors-inner", "aria-label": "Seções da página" },
      mk("sobre", EMPREENDIMENTO.sobre),
      mk("obra", EMPREENDIMENTO.obra),
      mk("materiais", EMPREENDIMENTO.materiais),
    ),
  );
}

function currentId() {
  // Extrai o id da hash atual (para re-navegação dos âncoras sem recarregar).
  const m = location.hash.match(/\/produtos\/([^?/#]+)/);
  return m ? m[1] : "";
}

function sobreSection(emp) {
  return el("section", { id: "sec-sobre", class: "emp-section emp-sobre" },
    el("h2", { class: "emp-section-titulo" }, EMPREENDIMENTO.sobre),
    el("p", null, emp.sobre || "—"),
  );
}

async function obraSection(emp) {
  const grid = el("div", { class: "emp-obra-grid" },
    emp.previsaoEntrega
      ? el("div", { class: "emp-obra-field" },
          el("span", { class: "emp-obra-label" }, EMPREENDIMENTO.previsaoEntrega),
          el("span", { class: "emp-obra-valor" }, formatDate(emp.previsaoEntrega)),
        )
      : null,
  );

  // Lançamento e pré-lançamento não mostram andamento; sem dados, o card some.
  const mostraStatus = !["lancamento", "pre_lancamento"].includes(emp.situacao) && temDadosObra(emp.obra);
  const status = mostraStatus
    ? el("div", { class: "emp-status-obra" },
        statusObraBloco({ obra: emp.obra, situacao: emp.situacao }),
        emp.obra.atualizadoEm
          ? el("p", { class: "status-obra-atualizado" }, EMPREENDIMENTO.atualizadoEm(formatDate(emp.obra.atualizadoEm)))
          : null,
      )
    : null;

  const fotosWrap = el("div", { class: "emp-fotos" });
  try {
    const fotos = await fotosSvc.listar(emp.id);
    if (fotos.length === 0) {
      fotosWrap.replaceChildren(el("p", { class: "emp-obra-atualizado" }, "Sem fotos de obra cadastradas para este empreendimento."));
    } else {
      fotosWrap.replaceChildren(...fotos.map(fotoLinha));
    }
  } catch {
    fotosWrap.replaceChildren(el("p", { class: "emp-obra-atualizado" }, SISTEMA.naoFoiPossivelCarregar));
  }

  return el("section", { id: "sec-obra", class: "emp-section emp-obra" },
    el("h2", { class: "emp-section-titulo" }, EMPREENDIMENTO.tituloObra),
    emp.previsaoEntrega ? grid : null,
    status,
    fotosWrap,
  );
}

function fotoLinha(foto) {
  const [ano, mes] = foto.mesReferencia.split("-");
  const label = formatMonthYear(new Date(Number(ano), Number(mes) - 1, 1));
  const arquivosDessaPasta = ARQUIVOS_POR_PASTA[foto.id] || [];
  const sub = arquivosDessaPasta.length > 0
    ? `${arquivosDessaPasta.length} ${arquivosDessaPasta.length === 1 ? "arquivo" : "arquivos"}`
    : null;

  return pastaNavegavel({
    pastaId: foto.id,
    titulo: label,
    sub,
    onBaixarPasta: async () => {
      try {
        await fotosSvc.baixar(foto.id);
        showSuccess(EMPREENDIMENTO.downloadConcluido);
      } catch (err) {
        showError(err?.code === ERROR_CODES.DOWNLOAD_FALHOU ? ERROS.downloadFalhou : (err?.message || ERROS.downloadFalhou));
      }
    },
  });
}

const CAT_ICON = {
  book: "folder",
  fotos: "building",
  tres_d: "boxes",
  posts: "folder",
  videos: "file_video",
};

async function materiaisSection(emp) {
  const lista = el("div", { class: "emp-materiais-list" });
  try {
    const itens = await matSvc.listarDoEmpreendimento(emp.id);
    lista.replaceChildren(...itens.map(materialCard));
  } catch {
    lista.replaceChildren(el("p", { class: "emp-obra-atualizado" }, SISTEMA.naoFoiPossivelCarregar));
  }
  return el("section", { id: "sec-materiais", class: "emp-section emp-materiais" },
    el("h2", { class: "emp-section-titulo" }, EMPREENDIMENTO.materiais),
    lista,
  );
}

function materialCard(item) {
  const cat = item.categoria;
  const nome = EMPREENDIMENTO.categorias[cat.id]?.nome || cat.nome;
  const descricao = EMPREENDIMENTO.categorias[cat.id]?.descricao || cat.descricao || "";

  // Material indisponível → card compacto sem pasta
  if (!item.disponivel) {
    return el("article", { class: "mat-card mat-card-indisponivel-wrap" },
      el("div", { class: "mat-card-head" },
        el("h3", { class: "mat-card-nome" }, nome),
      ),
      el("p", { class: "mat-card-desc" }, descricao),
      el("p", { class: "mat-card-indisponivel" }, EMPREENDIMENTO.categoriaSemArquivo),
    );
  }

  // Material disponível → card colapsável que lista os arquivos ao abrir
  const selos = (item.selos || []).map((s) =>
    el("span",
      { class: `badge ${s === "novo" ? "badge-novo" : "badge-atualizado"}` },
      s === "novo" ? SELOS.novo : SELOS.atualizado,
    ),
  );

  const sub = `${descricao} · ${EMPREENDIMENTO.atualizadoEm(formatDate(item.material.updatedAt))}`;

  return pastaNavegavel({
    pastaId: item.material.id,
    titulo: nome,
    sub,
    badges: selos,
    icone: CAT_ICON[cat.id] || "folder",
    textoBaixarPasta: "Baixar tudo",
    onBaixarPasta: async () => {
      try {
        await matSvc.baixarENomear(item.material.id);
        showSuccess(EMPREENDIMENTO.downloadConcluido);
      } catch (err) {
        showError(err?.code === ERROR_CODES.DOWNLOAD_FALHOU ? ERROS.downloadFalhou : (err?.message || ERROS.downloadFalhou));
      }
    },
  });
}

function avisoUso() {
  return el("section", { class: "emp-section" },
    el("div", { class: "emp-aviso" },
      el("span", { class: "emp-aviso-icon" }, icon("info")),
      el("span", null, EMPREENDIMENTO.avisoUso),
    ),
  );
}

/** Marca o link do atalho correspondente à seção visível. */
function setupAnchorsSpy(page) {
  const anchors = page.querySelectorAll(".emp-anchor");
  if (anchors.length === 0) return;
  // Clique rola suavemente até a seção
  anchors.forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const sec = page.querySelector(`#sec-${a.dataset.section}`);
      if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  // Destaca a seção visível
  const sections = ["sobre", "obra", "materiais"].map((id) => page.querySelector(`#sec-${id}`));
  const io = new IntersectionObserver((entries) => {
    for (const ent of entries) {
      if (ent.isIntersecting) {
        const id = ent.target.id.replace("sec-", "");
        anchors.forEach((a) => a.classList.toggle("is-active", a.dataset.section === id));
      }
    }
  }, { rootMargin: "-40% 0px -55% 0px", threshold: 0 });
  for (const s of sections) if (s) io.observe(s);
}
