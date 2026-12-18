/**
 * Formatação de datas, números e tempo relativo em pt-BR.
 * A data "hoje" é configurável pelo mock para que selos de 7 dias sempre
 * apareçam em dev.
 */

import { TODAY_OVERRIDE } from "../config/constants.js";

const LOCALE = "pt-BR";

const dateLong = new Intl.DateTimeFormat(LOCALE, { day: "2-digit", month: "long", year: "numeric" });
const dateShort = new Intl.DateTimeFormat(LOCALE, { day: "2-digit", month: "2-digit", year: "numeric" });
const dateTime = new Intl.DateTimeFormat(LOCALE, { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
const timeHM = new Intl.DateTimeFormat(LOCALE, { hour: "2-digit", minute: "2-digit" });
const monthYear = new Intl.DateTimeFormat(LOCALE, { month: "long", year: "numeric" });
const rtf = new Intl.RelativeTimeFormat(LOCALE, { numeric: "auto", style: "short" });

export function today() {
  return TODAY_OVERRIDE ? new Date(TODAY_OVERRIDE) : new Date();
}

function toDate(input) {
  if (input instanceof Date) return input;
  if (typeof input === "number") return new Date(input);
  // "YYYY-MM-DD" sem hora: data local (o padrão do JS seria UTC e mostraria o dia anterior).
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(input));
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return new Date(input);
}

export const formatDate       = (d) => dateLong.format(toDate(d));
export const formatDateShort  = (d) => dateShort.format(toDate(d));
export const formatDateTime   = (d) => dateTime.format(toDate(d));
export const formatTime       = (d) => timeHM.format(toDate(d));
export const formatMonthYear  = (d) => monthYear.format(toDate(d));

/** "há 2 h", "ontem", "amanhã", "há 3 dias" */
export function formatRelative(input) {
  const d = toDate(input);
  const now = today();
  const diffMs = d.getTime() - now.getTime();
  const absSec = Math.abs(diffMs) / 1000;

  if (absSec < 60) return rtf.format(Math.round(diffMs / 1000), "second");
  if (absSec < 3600) return rtf.format(Math.round(diffMs / 60000), "minute");
  if (absSec < 86400) return rtf.format(Math.round(diffMs / 3600000), "hour");
  if (absSec < 86400 * 7) return rtf.format(Math.round(diffMs / 86400000), "day");
  if (absSec < 86400 * 30) return rtf.format(Math.round(diffMs / (86400000 * 7)), "week");
  if (absSec < 86400 * 365) return rtf.format(Math.round(diffMs / (86400000 * 30)), "month");
  return rtf.format(Math.round(diffMs / (86400000 * 365)), "year");
}

/** Diferença em dias inteiros (positivo = futuro). */
export function diffDays(input) {
  const d = toDate(input);
  const now = today();
  const ms = d.setHours(0, 0, 0, 0) - now.setHours(0, 0, 0, 0);
  return Math.round(ms / 86400000);
}

/** Pega o primeiro nome (para a saudação). */
const percent2 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** 32.08 → "32,08%" */
export function formatPercent(value) {
  return `${percent2.format(Number(value) || 0)}%`;
}

/** "Bairro, cidade" ou só a cidade quando o bairro está vazio. */
export function formatLocal(bairro, cidade) {
  return [bairro, cidade].filter(Boolean).join(", ");
}

export function firstName(full) {
  if (!full) return "";
  return String(full).trim().split(/\s+/)[0];
}

export function pluralize(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`;
}
