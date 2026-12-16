/** Utilidades compartilhadas pelos serviços no modo mock. */

import { MOCK_DELAY, ERROR_CODES } from "../config/constants.js";
import { getState } from "../state/store.js";

export function delay() {
  const ms = MOCK_DELAY.min + Math.random() * (MOCK_DELAY.max - MOCK_DELAY.min);
  return new Promise((r) => setTimeout(r, ms));
}

export function clone(v) {
  return v == null ? v : JSON.parse(JSON.stringify(v));
}

/** Aplica cenários do modo dev que afetam todos os serviços. */
export function applyScenario() {
  const s = getState();
  if (!s.dev.enabled) return;
  if (s.dev.scenario === "sem_internet") {
    throw { code: ERROR_CODES.SEM_INTERNET };
  }
  if (s.dev.scenario === "sessao_expirada") {
    throw { code: ERROR_CODES.SESSAO_EXPIRADA };
  }
}

export function devEmptyList() {
  const s = getState();
  return s.dev.enabled && s.dev.scenario === "lista_vazia";
}

export function devDownloadError() {
  const s = getState();
  return s.dev.enabled && s.dev.scenario === "erro_download";
}
