/** Tela 8 — Meu perfil. */

import { el } from "../utils/dom.js";
import { icon } from "../ui/icons.js";
import { PERFIL, APP } from "../config/copy.js";
import { getState, setTheme, clearSession } from "../state/store.js";
import { logout } from "../services/auth.js";
import { PROFILES } from "../config/constants.js";
import { confirmDialog } from "../ui/confirm-dialog.js";

export function renderPerfil() {
  const session = getState().session;
  if (!session) return el("section", { class: "page" });

  const nome = session.perfil === PROFILES.IMOBILIARIA
    ? session.imobiliaria?.nome || session.nome
    : session.nome;

  const imobNome = session.imobiliaria?.nome || perfilRotulo(session.perfil);
  const iniciais = (nome || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || "")
    .join("");

  const head = el("div", { class: "perfil-head" },
    el("div", { class: "perfil-avatar" }, iniciais || "?"),
    el("div", { class: "perfil-info" },
      el("div", { class: "perfil-nome" }, nome),
      el("div", { class: "perfil-email" }, session.email || ""),
    ),
  );

  const dados = el("div", { class: "perfil-bloco" },
    el("span", { class: "perfil-bloco-titulo" }, "Seus dados"),
    el("div", { class: "perfil-dado" },
      el("span", { class: "perfil-dado-label" }, "Nome"),
      el("span", { class: "perfil-dado-valor" }, nome),
    ),
    el("div", { class: "perfil-dado" },
      el("span", { class: "perfil-dado-label" }, "E-mail"),
      el("span", { class: "perfil-dado-valor" }, session.email || "—"),
    ),
    el("div", { class: "perfil-dado" },
      el("span", { class: "perfil-dado-label" }, session.perfil === PROFILES.IMOBILIARIA ? "Login" : "Imobiliária"),
      el("span", { class: "perfil-dado-valor" }, imobNome),
    ),
    el("div", null,
      el("a", { href: "#/criar-senha?token=dev", class: "btn btn-secondary btn-sm" }, PERFIL.alterarSenha),
    ),
  );

  const tema = el("div", { class: "perfil-bloco" },
    el("span", { class: "perfil-bloco-titulo" }, PERFIL.tema.label),
    temaOpcoes(),
  );

  const contato = el("div", { class: "perfil-bloco" },
    el("span", { class: "perfil-bloco-titulo" }, "Suporte"),
    el("p", { class: "perfil-contato" }, PERFIL.contatoBloco),
    el("p", { class: "perfil-contato" },
      el("strong", null, "[FALTA COPY: nome do gestor comercial]"),
      el("br", null),
      "[FALTA COPY: contato — WhatsApp e e-mail]",
    ),
  );

  const legais = el("div", { class: "perfil-bloco" },
    el("span", { class: "perfil-bloco-titulo" }, "Documentos"),
    el("div", { class: "perfil-links" },
      el("a", { class: "perfil-link", href: "#/perfil" }, PERFIL.avisoPrivacidade),
      el("a", { class: "perfil-link", href: "#/perfil" }, PERFIL.termosUso),
    ),
  );

  const sairBtn = el("button",
    { type: "button", class: "btn btn-danger" },
    icon("logout"), PERFIL.sair,
  );
  sairBtn.addEventListener("click", async () => {
    const ok = await confirmDialog({
      title: PERFIL.sairConfirm.titulo,
      message: PERFIL.sairConfirm.mensagem,
      confirmLabel: PERFIL.sairConfirm.confirmar,
      cancelLabel: PERFIL.sairConfirm.cancelar,
      variant: "danger",
    });
    if (!ok) return;
    sairBtn.disabled = true;
    try { await logout(); } catch {}
    clearSession();
    location.hash = "#/entrar";
  });
  const sair = el("div", { class: "perfil-sair" }, sairBtn);

  return el("section", { class: "page" },
    el("div", { class: "page-header" }, el("h1", { class: "page-title" }, PERFIL.titulo)),
    el("div", { class: "perfil" }, head, dados, tema, contato, legais, sair),
  );
}

function temaOpcoes() {
  const atual = getState().theme;
  const wrap = el("div", { class: "perfil-opcoes", role: "radiogroup", "aria-label": PERFIL.tema.label });
  const opcoes = [
    { value: "light", label: PERFIL.tema.opcoes.light, icon: "sun" },
    { value: "dark",  label: PERFIL.tema.opcoes.dark,  icon: "moon" },
    { value: "auto",  label: PERFIL.tema.opcoes.auto,  icon: "info" },
  ];
  for (const o of opcoes) {
    const btn = el("button",
      {
        type: "button",
        class: "perfil-opcao" + (atual === o.value ? " is-active" : ""),
        role: "radio",
        "aria-checked": atual === o.value ? "true" : "false",
        dataset: { value: o.value },
      },
      icon(o.icon), el("span", null, o.label),
    );
    btn.addEventListener("click", () => {
      setTheme(o.value);
      [...wrap.querySelectorAll(".perfil-opcao")].forEach((b) => {
        const active = b.dataset.value === o.value;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-checked", active ? "true" : "false");
      });
    });
    wrap.appendChild(btn);
  }
  return wrap;
}

function perfilRotulo(p) {
  switch (p) {
    case PROFILES.ADMIN: return "Administrador geral";
    case PROFILES.GESTOR_COMERCIAL: return "Gestor comercial";
    case PROFILES.MARKETING: return "Marketing";
    case PROFILES.IMOBILIARIA: return "Login da imobiliária";
    default: return "Equipe FAJ";
  }
}
