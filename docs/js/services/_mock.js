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

/**
 * PDF válido de uma página com as linhas dadas, para o download de exemplo
 * abrir no leitor de PDF em vez de parecer corrompido. Só no modo mock.
 */
export function buildPlaceholderPdf(lines) {
  // Helvetica + WinAnsiEncoding: acentos do português viram escapes octais Latin-1.
  const pdfText = (s) => [...String(s)].map((ch) => {
    if (ch === "\u2014" || ch === "\u2013") return "-";
    const c = ch.charCodeAt(0);
    if (ch === "(" || ch === ")" || ch === "\\") return "\\" + ch;
    if (c < 32) return " ";
    if (c > 126) return c <= 255 ? "\\" + c.toString(8).padStart(3, "0") : "?";
    return ch;
  }).join("");

  const body = lines
    .map((l, i) => `BT /F1 ${i === 0 ? 16 : 11} Tf 56 ${780 - i * 24} Td (${pdfText(l)}) Tj ET`)
    .join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    `<< /Length ${body.length} >>\nstream\n${body}\nendstream`,
  ];

  let out = "%PDF-1.4\n";
  const offsets = [];
  objects.forEach((obj, i) => {
    offsets.push(out.length);
    out += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  out += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;

  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i);
  return new Blob([bytes], { type: "application/pdf" });
}
