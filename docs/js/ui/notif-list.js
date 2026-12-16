/**
 * Renderização compartilhada da lista de notificações.
 * Usada pela tela cheia (/notificacoes) e pelo dropdown da topbar.
 */

import { el } from "../utils/dom.js";
import { icon } from "./icons.js";
import { formatRelative, formatDate } from "../utils/format.js";
import { NOTIFICACOES, SELOS } from "../config/copy.js";
import { marcarComoLida, marcarTodasComoLidas } from "../services/notificacoes.js";
import { setNotificacoesNaoLidas, getState } from "../state/store.js";
import { showSuccess } from "./toast.js";

const ICON_POR_TIPO = {
  novo_comunicado:     "bell-plus",
  comunicado_critico:  "warning",
  material_atualizado: "folder",
  fotos_obra:          "building",
  novo_compromisso:    "calendar",
  convite_treinamento: "users",
  lembrete_vespera:    "bell",
  lembrete_dia:        "bell",
};

function textoDoModelo(n) {
  const m = NOTIFICACOES.modelos;
  const p = n.payload || {};
  switch (n.tipo) {
    case "novo_comunicado":     return m.novoComunicado(p.titulo);
    case "comunicado_critico":  return m.comunicadoCritico(p.titulo);
    case "material_atualizado": return m.materialAtualizado(p.categoria, p.empreendimento);
    case "fotos_obra":          return m.fotosObra(p.mes, p.empreendimento);
    case "novo_compromisso":    return m.novoCompromisso(p.titulo, p.data);
    case "convite_treinamento": return m.conviteTreinamento(p.titulo, p.data);
    case "lembrete_vespera":    return m.lembreteVespera(p.titulo, p.hora);
    case "lembrete_dia":        return m.lembreteDia(p.titulo, p.hora);
    default: return n.titulo || "Notificação";
  }
}

function renderItem(n, onClick) {
  const unread = !n.lidaEm;
  const node = el("a",
    {
      class: "notif" + (unread ? " is-unread" : ""),
      href: n.link || "#/notificacoes",
    },
    el("span", { class: "notif-icon" }, icon(ICON_POR_TIPO[n.tipo] || "bell")),
    el("span", { class: "notif-text" }, textoDoModelo(n)),
    el("span", { class: "notif-when", title: formatDate(n.createdAt) }, formatRelative(n.createdAt)),
  );
  node.addEventListener("click", async () => {
    if (unread) {
      try { await marcarComoLida(n.id); } catch {}
      node.classList.remove("is-unread");
      const atual = Math.max(0, getState().notificacoesNaoLidas - 1);
      setNotificacoesNaoLidas(atual);
    }
    if (onClick) onClick();
  });
  return node;
}

/**
 * Renderiza o bloco de notificações: cabeçalho ("Notificações" + "Marcar todas
 * como lidas") e lista. Devolve { node, refresh() }.
 */
export function notifList({ onNavigate } = {}) {
  const headTitle = el("h2", { class: "notifs-titulo" }, NOTIFICACOES.titulo);
  const markBtn = el("button",
    { type: "button", class: "notifs-acao", hidden: true },
    NOTIFICACOES.marcarTodas,
  );
  const head = el("div", { class: "notifs-head" }, headTitle, markBtn);

  const list = el("div", { class: "notifs-list" });

  markBtn.addEventListener("click", async () => {
    markBtn.disabled = true;
    try {
      await marcarTodasComoLidas();
      list.querySelectorAll(".notif.is-unread").forEach((n) => n.classList.remove("is-unread"));
      markBtn.hidden = true;
      setNotificacoesNaoLidas(0);
      showSuccess(NOTIFICACOES.marcarTodasConfirmacao);
    } finally {
      markBtn.disabled = false;
    }
  });

  const node = el("div", { class: "notifs" }, head, list);

  async function refresh(items) {
    if (!items || items.length === 0) {
      list.replaceChildren(
        el("div", { class: "empty" },
          el("p", { class: "empty-text" }, NOTIFICACOES.vazio),
        ),
      );
      markBtn.hidden = true;
      return;
    }
    const anyUnread = items.some((n) => !n.lidaEm);
    markBtn.hidden = !anyUnread;
    list.replaceChildren(
      ...items.map((n) => renderItem(n, onNavigate)),
    );
  }

  return { node, refresh };
}
