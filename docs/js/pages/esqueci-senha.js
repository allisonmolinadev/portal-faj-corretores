/** Tela 1.1 — Redefinir senha. */

import { el } from "../utils/dom.js";
import { icon } from "../ui/icons.js";
import { field } from "../ui/field.js";
import { authLayout } from "../ui/auth-layout.js";
import { REDEFINIR_SENHA } from "../config/copy.js";
import { esqueciSenha } from "../services/auth.js";
import { isEmail } from "../utils/validate.js";

export function renderEsqueciSenha() {
  const email = field({
    type: "email",
    label: REDEFINIR_SENHA.emailLabel,
    name: "email",
    autocomplete: "email",
    inputmode: "email",
    required: true,
  });

  const notice = el("div", { class: "auth-notice", hidden: true, role: "status" },
    el("span", { class: "auth-notice-icon" }, icon("check")),
    el("span", null, REDEFINIR_SENHA.confirmacao),
  );

  const submitBtn = el("button",
    { type: "submit", class: "btn btn-primary btn-block btn-lg" },
    REDEFINIR_SENHA.enviar,
  );

  const form = el("form", { class: "auth-form", novalidate: true },
    email.node,
    notice,
    submitBtn,
    el("div", { class: "auth-row-between", style: "justify-content:center" },
      el("a", { href: "#/entrar", class: "auth-link" }, REDEFINIR_SENHA.voltar),
    ),
  );

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    email.clearError();
    if (!isEmail(email.getValue())) {
      email.setError("E-mail inválido");
      return;
    }
    setBusy(submitBtn, true);
    try {
      await esqueciSenha({ email: email.getValue() });
      notice.hidden = false;
      email.input.disabled = true;
      submitBtn.disabled = true;
      submitBtn.textContent = REDEFINIR_SENHA.enviar;
    } finally {
      setBusy(submitBtn, false, { keepDisabled: notice.hidden === false });
    }
  });

  const body = el("div", { class: "auth-card" },
    el("h1", { class: "auth-title" }, REDEFINIR_SENHA.titulo),
    el("p", { class: "auth-subtitle" }, REDEFINIR_SENHA.texto),
    form,
  );

  requestAnimationFrame(() => email.input.focus());

  return authLayout({ body });
}

function setBusy(btn, busy, { keepDisabled = false } = {}) {
  btn.setAttribute("aria-busy", busy ? "true" : "false");
  btn.disabled = busy || keepDisabled;
  if (busy) {
    btn.dataset.originalText = btn.textContent;
    btn.textContent = "Enviando...";
  } else if (btn.dataset.originalText) {
    btn.textContent = btn.dataset.originalText;
  }
}
