/** Tela 1.2 — Criar nova senha. */

import { el } from "../utils/dom.js";
import { icon } from "../ui/icons.js";
import { field } from "../ui/field.js";
import { authLayout } from "../ui/auth-layout.js";
import { CRIAR_SENHA, REDEFINIR_SENHA } from "../config/copy.js";
import { criarSenha } from "../services/auth.js";
import { isValidPassword } from "../utils/validate.js";
import { showToast } from "../ui/toast.js";

export function renderCriarSenha() {
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  const token = params.get("token") || "dev-token-mock-1234";

  const senha = field({
    type: "password",
    label: CRIAR_SENHA.novaSenha,
    name: "password",
    autocomplete: "new-password",
    required: true,
    togglePassword: true,
    hint: CRIAR_SENHA.ajuda,
  });

  const confirmar = field({
    type: "password",
    label: CRIAR_SENHA.confirmar,
    name: "password-confirm",
    autocomplete: "new-password",
    required: true,
    togglePassword: true,
  });

  const notice = el("div", { class: "auth-notice", hidden: true, role: "status" },
    el("span", { class: "auth-notice-icon" }, icon("check")),
    el("span", null, CRIAR_SENHA.confirmacao),
  );

  const submitBtn = el("button",
    { type: "submit", class: "btn btn-primary btn-block btn-lg" },
    CRIAR_SENHA.salvar,
  );

  const form = el("form", { class: "auth-form", novalidate: true },
    senha.node,
    confirmar.node,
    notice,
    submitBtn,
    el("div", { class: "auth-row-between", style: "justify-content:center" },
      el("a", { href: "#/entrar", class: "auth-link" }, REDEFINIR_SENHA.voltar),
    ),
  );

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    senha.clearError();
    confirmar.clearError();

    let valid = true;
    if (!isValidPassword(senha.getValue())) {
      senha.setError(CRIAR_SENHA.ajuda);
      valid = false;
    }
    if (senha.getValue() !== confirmar.getValue()) {
      confirmar.setError(CRIAR_SENHA.senhasNaoConferem);
      valid = false;
    }
    if (!valid) return;

    setBusy(submitBtn, true);
    try {
      await criarSenha({ token, password: senha.getValue() });
      notice.hidden = false;
      senha.input.disabled = true;
      confirmar.input.disabled = true;
      submitBtn.disabled = true;
      // Redireciona para o login após 1.4s
      setTimeout(() => { location.hash = "#/entrar"; }, 1400);
    } catch (err) {
      showToast(err?.message || "Não foi possível salvar. Tente abrir o link do e-mail de novo.", { variant: "error" });
    } finally {
      setBusy(submitBtn, false, { keepDisabled: notice.hidden === false });
    }
  });

  const body = el("div", { class: "auth-card" },
    el("h1", { class: "auth-title" }, CRIAR_SENHA.titulo),
    form,
  );

  requestAnimationFrame(() => senha.input.focus());
  return authLayout({ body });
}

function setBusy(btn, busy, { keepDisabled = false } = {}) {
  btn.setAttribute("aria-busy", busy ? "true" : "false");
  btn.disabled = busy || keepDisabled;
  if (busy) {
    btn.dataset.originalText = btn.textContent;
    btn.textContent = "Salvando...";
  } else if (btn.dataset.originalText) {
    btn.textContent = btn.dataset.originalText;
  }
}
