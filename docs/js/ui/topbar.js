import { el } from "../utils/dom.js";
import { icon } from "./icons.js";
import { NAV } from "../config/copy.js";
import { getState, subscribe, setTheme } from "../state/store.js";
import { openNotifPanel, isDesktopNotifPanel, closeNotifPanel } from "./notif-panel.js";
import { PROFILES } from "../config/constants.js";

export function topbar() {
  const logoImg = el("img", {
    class: "topbar-logo-img",
    alt: "Portal FAJ Corretores",
    width: 120,
    height: 32,
  });
  updateLogo(logoImg);

  // Botão de alternar tema (claro ↔ escuro)
  const themeBtn = el(
    "button",
    {
      class: "btn-icon btn-icon-soft",
      type: "button",
      "aria-label": "Alternar tema",
      title: "Alternar tema",
    },
    icon("moon"),
  );
  function syncThemeIcon() {
    const eff = getState().effectiveTheme || "light";
    themeBtn.replaceChildren(icon(eff === "dark" ? "sun" : "moon"));
    themeBtn.title = eff === "dark" ? "Mudar para tema claro" : "Mudar para tema escuro";
    themeBtn.setAttribute("aria-label", themeBtn.title);
  }
  themeBtn.addEventListener("click", () => {
    const eff = getState().effectiveTheme || "light";
    setTheme(eff === "dark" ? "light" : "dark");
  });

  const notifBtn = el(
    "button",
    {
      class: "btn-icon btn-icon-soft",
      type: "button",
      "aria-label": NAV.notificacoes,
      "aria-haspopup": "dialog",
      title: NAV.notificacoes,
    },
    icon("bell")
  );
  notifBtn.addEventListener("click", (e) => {
    if (isDesktopNotifPanel()) {
      e.preventDefault();
      openNotifPanel(notifBtn);
    } else {
      location.hash = "#/notificacoes";
    }
  });
  const badge = el("span", { class: "badge-count sr-only", "aria-live": "polite" }, "0");
  notifBtn.appendChild(badge);

  // Perfil mini (visível no desktop)
  const userAvatar = el("span", { class: "topbar-user-avatar" }, "?");
  const userNome = el("span", { class: "topbar-user-nome" }, "");
  const userSub = el("span", { class: "topbar-user-sub" }, "");
  const userLabels = el("span", { class: "topbar-user-labels" }, userNome, userSub);
  const perfilDesk = el("a",
    { class: "topbar-user", href: "#/perfil", "aria-label": NAV.perfil, title: NAV.perfil },
    userAvatar, userLabels,
  );

  // Botão circular alternativo (mobile)
  const perfilMobile = el("a",
    { class: "btn-icon btn-icon-soft", href: "#/perfil", "aria-label": NAV.perfil, title: NAV.perfil },
    icon("user"),
  );

  const bar = el(
    "header",
    { class: "topbar", role: "banner" },
    el("a", { class: "topbar-logo", href: "#/inicio", "aria-label": "Portal FAJ Corretores" }, logoImg),
    el("div", { class: "topbar-actions" }, themeBtn, notifBtn, perfilDesk, perfilMobile)
  );

  window.addEventListener("hashchange", closeNotifPanel);

  subscribe((s) => {
    updateLogo(logoImg);
    updateBadge(badge, s.notificacoesNaoLidas);
    updateUser(s.session, userAvatar, userNome, userSub);
    syncThemeIcon();
  });

  updateBadge(badge, getState().notificacoesNaoLidas);
  updateUser(getState().session, userAvatar, userNome, userSub);
  syncThemeIcon();

  return bar;
}

function updateLogo(img) {
  const theme = getState().effectiveTheme || "light";
  img.src = theme === "dark"
    ? "assets/brand/logo-branco.png"
    : "assets/brand/logo-azul.png";
}

function updateBadge(node, n) {
  if (n > 0) {
    node.textContent = n > 99 ? "99+" : String(n);
    node.classList.remove("sr-only");
  } else {
    node.textContent = "0";
    node.classList.add("sr-only");
  }
}

function updateUser(session, avatarNode, nomeNode, subNode) {
  if (!session) {
    avatarNode.textContent = "?";
    nomeNode.textContent = "";
    subNode.textContent = "";
    return;
  }
  const displayName = session.perfil === PROFILES.IMOBILIARIA
    ? session.imobiliaria?.nome || session.nome
    : session.nome;
  const sub = session.perfil === PROFILES.CORRETOR && session.imobiliaria
    ? session.imobiliaria.nome
    : perfilLabel(session.perfil);
  avatarNode.textContent = iniciais(displayName);
  nomeNode.textContent = displayName;
  subNode.textContent = sub;
}

function iniciais(n) {
  if (!n) return "?";
  return n.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase() || "").join("");
}

function perfilLabel(p) {
  switch (p) {
    case PROFILES.ADMIN: return "Administrador geral";
    case PROFILES.GESTOR_COMERCIAL: return "Gestor comercial";
    case PROFILES.MARKETING: return "Marketing";
    case PROFILES.IMOBILIARIA: return "Imobiliária";
    default: return "";
  }
}
