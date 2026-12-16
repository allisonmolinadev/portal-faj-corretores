/** Tela 2 — Início. */

import { el } from "../utils/dom.js";
import { INICIO, PRODUTOS, mensagemErro } from "../config/copy.js";
import { getState } from "../state/store.js";
import { firstName } from "../utils/format.js";
import { STORAGE_KEYS, PROFILES } from "../config/constants.js";
import { empreendimentoCard } from "../ui/empreendimento-card.js";
import { bentoDestaques, bentoSkeleton, escolherEmpreendimentoDestaque } from "../ui/bento-destaques.js";
import {
  comunicadoItem, compromissoItem, materialAtualizadoItem, listItemSkeleton,
} from "../ui/list-items.js";

import * as empreendimentosSvc from "../services/empreendimentos.js";
import * as materiaisSvc      from "../services/materiais.js";
import * as comunicadosSvc    from "../services/comunicados.js";
import * as agendaSvc         from "../services/agenda.js";

export function renderInicio() {
  const session = getState().session;
  if (!session) return el("section", { class: "page" });

  const bentoSlot = el("div", { "data-key": "bento" }, bentoSkeleton());

  const page = el("section", { class: "inicio" },
    saudacao(session),
    bentoSlot,
    bloco("Seus produtos", INICIO.verTodos, "#/produtos",
      produtosContainer(),
    ),
    bloco(INICIO.blocoComunicados, INICIO.verTodos, "#/comunicados",
      listaStack("comunicados"),
    ),
    bloco(INICIO.blocoAgenda, INICIO.verAgenda, "#/agenda",
      listaStack("agenda"),
    ),
    bloco(INICIO.blocoAtualizados, null, null,
      listaStack("atualizados"),
    ),
  );

  // Carregamento assíncrono dos 4 blocos, cada um substitui seu próprio skeleton.
  loadProdutos(page);
  loadComunicados(page);
  loadAgenda(page);
  loadAtualizados(page);

  return page;
}

function saudacao(session) {
  const nome = session.perfil === PROFILES.IMOBILIARIA
    ? session.imobiliaria?.nome || session.nome
    : firstName(session.nome);

  const primeiroAcesso = detectarPrimeiroAcesso();
  if (primeiroAcesso) marcarPrimeiroAcessoFeito();

  const titulo = primeiroAcesso
    ? INICIO.saudacaoPrimeiroAcesso(nome)
    : INICIO.saudacao(nome);

  return el("div", { class: "inicio-saudacao" },
    el("h1", { class: "inicio-saudacao-titulo" }, titulo),
    el("p", { class: "inicio-saudacao-sub" }, INICIO.subSaudacao),
  );
}

function detectarPrimeiroAcesso() {
  const s = getState();
  if (s.dev.enabled && s.dev.scenario === "primeiro_acesso") return true;
  const key = STORAGE_KEYS.avisoPrivacidadeAceito + ".saudado"; // reutiliza namespace
  try { return !localStorage.getItem(key); } catch { return false; }
}
function marcarPrimeiroAcessoFeito() {
  try { localStorage.setItem(STORAGE_KEYS.avisoPrivacidadeAceito + ".saudado", "1"); } catch {}
}

/** Bloco com título, link opcional e conteúdo. */
function bloco(titulo, acaoLabel, acaoHref, body) {
  const head = el("div", { class: "inicio-bloco-head" },
    el("h2", { class: "inicio-bloco-titulo" }, titulo),
    acaoLabel && acaoHref
      ? el("a", { class: "inicio-bloco-acao", href: acaoHref }, acaoLabel)
      : null,
  );
  return el("section", { class: "inicio-bloco" }, head, body);
}

// ---------- Produtos (carrossel / grade) ----------

function produtosContainer() {
  const box = el("div", { class: "inicio-produtos" },
    produtoSkeleton(), produtoSkeleton(), produtoSkeleton(),
  );
  box.dataset.key = "produtos";
  return box;
}

function produtoSkeleton() {
  return el("div", { class: "skeleton skeleton-card", "aria-hidden": "true" });
}

async function loadProdutos(page) {
  const box = page.querySelector('[data-key="produtos"]');
  const bentoSlot = page.querySelector('[data-key="bento"]');
  try {
    const [emps, idsAtualizados, comunicadosImp, proximosAgenda] = await Promise.all([
      empreendimentosSvc.listar(),
      materiaisSvc.empreendimentosComAtualizacaoRecente(),
      comunicadosSvc.importantes({ limite: 1 }).catch(() => []),
      agendaSvc.proximos({ limite: 1 }).catch(() => []),
    ]);
    if (emps.length === 0) {
      box.replaceChildren(emptyState(PRODUTOS.vazio));
      bentoSlot.replaceChildren();
      return;
    }
    const set = new Set(idsAtualizados);
    // Bento grid: empreendimento destaque + 1 comunicado + 1 compromisso
    const empDestaque = escolherEmpreendimentoDestaque(emps, set);
    const bento = bentoDestaques({
      empreendimento: empDestaque,
      idsAtualizados: set,
      comunicado: comunicadosImp[0] || null,
      compromisso: proximosAgenda[0] || null,
    });
    bentoSlot.replaceChildren(bento || document.createDocumentFragment());
    // Carrossel/grade de produtos
    box.replaceChildren(
      ...emps.map((e) => empreendimentoCard(e, { atualizadoRecentemente: set.has(e.id) })),
    );
  } catch (err) {
    box.replaceChildren(emptyState(mensagemErro(err)));
    const bs = page.querySelector('[data-key="bento"]');
    if (bs) bs.replaceChildren();
  }
}

// ---------- Listas verticais ----------

function listaStack(key) {
  const stack = el("div", { class: "list-stack" },
    listItemSkeleton(), listItemSkeleton(), listItemSkeleton(),
  );
  stack.dataset.key = key;
  return stack;
}

function emptyState(message) {
  return el("div", { class: "empty" },
    el("p", { class: "empty-text" }, message),
  );
}

async function loadComunicados(page) {
  const stack = page.querySelector('[data-key="comunicados"]');
  try {
    const itens = await comunicadosSvc.importantes({ limite: 3 });
    if (itens.length === 0) {
      stack.replaceChildren(emptyState(INICIO.vazioComunicados));
      return;
    }
    stack.replaceChildren(...itens.map(comunicadoItem));
  } catch {
    stack.replaceChildren(emptyState(INICIO.vazioComunicados));
  }
}

async function loadAgenda(page) {
  const stack = page.querySelector('[data-key="agenda"]');
  try {
    const itens = await agendaSvc.proximos({ limite: 3 });
    if (itens.length === 0) {
      stack.replaceChildren(emptyState(INICIO.vazioAgenda));
      return;
    }
    stack.replaceChildren(...itens.map(compromissoItem));
  } catch {
    stack.replaceChildren(emptyState(INICIO.vazioAgenda));
  }
}

async function loadAtualizados(page) {
  const stack = page.querySelector('[data-key="atualizados"]');
  try {
    const itens = await materiaisSvc.atualizadosRecentemente({ limite: 5 });
    if (itens.length === 0) {
      stack.replaceChildren(emptyState(INICIO.vazioAtualizados));
      return;
    }
    stack.replaceChildren(...itens.map(materialAtualizadoItem));
  } catch {
    stack.replaceChildren(emptyState(INICIO.vazioAtualizados));
  }
}
