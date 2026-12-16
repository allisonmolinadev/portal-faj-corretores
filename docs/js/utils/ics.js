/**
 * Geração de arquivo .ics para "Adicionar ao meu calendário".
 * Tudo acontece no cliente, sem backend: montamos o conteúdo .ics e
 * disparamos o download via Blob.
 */

function pad(n) { return String(n).padStart(2, "0"); }

/** YYYYMMDDTHHMMSS no fuso local. O calendário trata como wall clock. */
function toLocalDateTime(dateISO, time) {
  const [h, m] = (time || "00:00").split(":").map((x) => parseInt(x, 10) || 0);
  const d = new Date(dateISO + "T00:00:00");
  d.setHours(h, m, 0, 0);
  return (
    d.getFullYear().toString() +
    pad(d.getMonth() + 1) +
    pad(d.getDate()) +
    "T" +
    pad(d.getHours()) +
    pad(d.getMinutes()) +
    "00"
  );
}

function escapeIcs(v) {
  return String(v || "")
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function foldLine(line) {
  // RFC 5545: linhas até 75 octetos, quebradas com CRLF + espaço
  if (line.length <= 75) return line;
  const parts = [];
  let i = 0;
  while (i < line.length) {
    parts.push((i === 0 ? "" : " ") + line.slice(i, i + 74));
    i += 74;
  }
  return parts.join("\r\n");
}

/** Monta um VCALENDAR com um VEVENT e devolve a string .ics. */
export function buildIcs({ uid, titulo, descricao, localOuLink, data, hora, duracaoMinutos = 60 }) {
  const dtStart = toLocalDateTime(data, hora);
  const [h, m] = (hora || "00:00").split(":").map((x) => parseInt(x, 10) || 0);
  const end = new Date(data + "T00:00:00");
  end.setHours(h, m + duracaoMinutos, 0, 0);
  const dtEnd =
    end.getFullYear().toString() +
    pad(end.getMonth() + 1) +
    pad(end.getDate()) +
    "T" +
    pad(end.getHours()) +
    pad(end.getMinutes()) +
    "00";
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d+Z$/, "Z");

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FAJ Empreendimentos//Portal FAJ Corretores//PT-BR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:" + escapeIcs(uid || `${Date.now()}@portal-faj`),
    "DTSTAMP:" + stamp,
    "DTSTART:" + dtStart,
    "DTEND:" + dtEnd,
    "SUMMARY:" + escapeIcs(titulo),
    "DESCRIPTION:" + escapeIcs(descricao),
    "LOCATION:" + escapeIcs(localOuLink),
    "END:VEVENT",
    "END:VCALENDAR",
  ].map(foldLine);

  return lines.join("\r\n");
}

/** Dispara o download do .ics no navegador. */
export function downloadIcs(compromisso) {
  const ics = buildIcs({
    uid: `${compromisso.id}@portal-faj`,
    titulo: compromisso.titulo,
    descricao: compromisso.descricao,
    localOuLink: compromisso.localOuLink,
    data: compromisso.data,
    hora: compromisso.hora,
    duracaoMinutos: compromisso.duracaoMinutos || 60,
  });
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${compromisso.id}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
