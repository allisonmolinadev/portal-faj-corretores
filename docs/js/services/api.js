/**
 * Cliente HTTP único.
 * Fica desligado nesta fase (todos os serviços rodam com USE_MOCK = true).
 * Quando o backend estiver pronto, basta trocar a flag em `config/constants.js`.
 */

import { API_BASE, ERROR_CODES } from "../config/constants.js";

async function request(method, path, { body, query } = {}) {
  const url = new URL(API_BASE + path, location.origin);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v != null) url.searchParams.set(k, String(v));
    }
  }
  const res = await fetch(url.toString(), {
    method,
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401) throw { code: ERROR_CODES.SESSAO_EXPIRADA };
  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw { code: data.code || "ERRO", message: data.message };
  return data;
}

export const api = {
  get:  (path, query) => request("GET",  path, { query }),
  post: (path, body)  => request("POST", path, { body }),
  put:  (path, body)  => request("PUT",  path, { body }),
  patch:(path, body)  => request("PATCH",path, { body }),
  del:  (path)        => request("DELETE", path),
};
