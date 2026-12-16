/** Validações compartilhadas entre formulários. */

import { SISTEMA, CRIAR_SENHA } from "../config/copy.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isEmail(v) {
  return typeof v === "string" && EMAIL_RE.test(v.trim());
}

export function isNonEmpty(v) {
  return v != null && String(v).trim().length > 0;
}

export function minLength(v, n) {
  return typeof v === "string" && v.length >= n;
}

/** Senha mínima: 8 caracteres (regra do PDF). */
export function isValidPassword(v) {
  return minLength(v, 8);
}

export function match(a, b) {
  return a === b;
}

/** Compõe erros de um formulário. Retorna `{}` quando tudo válido. */
export function collectErrors(fields) {
  const errors = {};
  for (const [name, rules] of Object.entries(fields)) {
    const { value, required, email, password, confirmOf } = rules;
    if (required && !isNonEmpty(value)) { errors[name] = SISTEMA.campoObrigatorio; continue; }
    if (email && !isEmail(value))       { errors[name] = "E-mail inválido";    continue; }
    if (password && !isValidPassword(value)) { errors[name] = CRIAR_SENHA.ajuda; continue; }
    if (confirmOf && !match(value, fields[confirmOf]?.value)) { errors[name] = CRIAR_SENHA.senhasNaoConferem; continue; }
  }
  return errors;
}
