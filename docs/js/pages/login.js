/** Tela 1 — Login. */

import { el } from "../utils/dom.js";
import { icon } from "../ui/icons.js";
import { field } from "../ui/field.js";
import { authLayout } from "../ui/auth-layout.js";
import { LOGIN, ERROS } from "../config/copy.js";
import { login, emailsAceitos } from "../services/auth.js";
import { setSession, getState } from "../state/store.js";
import { isEmail } from "../utils/validate.js";
import { ERROR_CODES } from "../config/constants.js";

export function renderLogin() {
  const email = field({
    type: "email",
    label: LOGIN.emailLabel,
    name: "email",
    placeholder: LOGIN.emailPlaceholder,
    autocomplete: "email",
    inputmode: "email",
    required: true,
  });

  const senha = field({
    type: "password",
    label: LOGIN.senhaLabel,
    name: "password",
    autocomplete: "current-password",
    required: true,
    togglePassword: true,
  });

  const alertBox = el("div", { class: "auth-alert", hidden: true, role: "alert" },
    el("span", { class: "auth-alert-icon" }, icon("warning")),
    el("span", { class: "auth-alert-text" }, ""),
  );
  function showAlert(msg) {
    alertBox.lastChild.textContent = msg;
    alertBox.hidden = false;
  }
  function clearAlert() { alertBox.hidden = true; alertBox.lastChild.textContent = ""; }

  const submitBtn = el("button",
    { type: "submit", class: "btn btn-primary btn-block btn-lg" },
    LOGIN.entrar,
  );

  const form = el("form", { class: "auth-form", novalidate: true },
    email.node,
    senha.node,
    el("div", { class: "auth-row-between" },
      el("a", { href: "#/esqueci-senha", class: "auth-link" }, LOGIN.esqueciSenha),
    ),
    alertBox,
    submitBtn,
  );

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAlert();
    email.clearError();
    senha.clearError();

    let valid = true;
    if (!isEmail(email.getValue())) { email.setError("E-mail inválido"); valid = false; }
    if (!senha.getValue()) { senha.setError("Informe a senha"); valid = false; }
    if (!valid) return;

    setBusy(submitBtn, true);
    try {
      const user = await login({ email: email.getValue(), password: senha.getValue() });
      setSession(user);
      location.hash = "#/inicio";
    } catch (err) {
      const code = err?.code;
      if (code === ERROR_CODES.ACESSO_DESATIVADO) showAlert(ERROS.acessoDesativado);
      else showAlert(ERROS.loginInvalido);
      senha.input.focus();
      senha.input.select();
    } finally {
      setBusy(submitBtn, false);
    }
  });

  const body = el("div", { class: "auth-card" },
    el("h1", { class: "auth-title" }, LOGIN.entrar),
    el("p", { class: "auth-subtitle" }, LOGIN.subtitulo),
    form,
    getState().dev.enabled ? devHint() : null,
  );

  const footer = el("p", { class: "auth-footer" }, LOGIN.rodape);

  // Autofoco no primeiro campo sem senha preenchida
  requestAnimationFrame(() => email.input.focus());

  return authLayout({ body, footer });
}

function devHint() {
  return el("div", { class: "auth-hint" },
    el("strong", null, "Modo dev — credenciais de teste"),
    el("p", null, "Qualquer senha com 8+ caracteres funciona (ex.: ", el("code", null, "faj12345"), ")."),
    el("ul", null, ...emailsAceitos().map((e) => el("li", null, el("code", null, e)))),
  );
}

function setBusy(btn, busy) {
  btn.disabled = busy;
  btn.setAttribute("aria-busy", busy ? "true" : "false");
  if (busy) {
    btn.dataset.originalText = btn.textContent;
    btn.textContent = "Entrando...";
  } else if (btn.dataset.originalText) {
    btn.textContent = btn.dataset.originalText;
  }
}
