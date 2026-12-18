/**
 * Lightbox de preview de arquivo com download direto.
 *
 * Abre modal por cima da página mostrando a visualização do arquivo
 * conforme o tipo (imagem, vídeo, PDF ou placeholder). Permite:
 *   - Baixar diretamente pelo botão no header
 *   - Navegar com ← → entre os arquivos da mesma pasta
 *   - Fechar com Esc, clique fora ou botão X
 *
 * Como os arquivos são mock (só metadata), a imagem usa um placeholder SVG
 * baseado no nome, o vídeo um vídeo de teste e o PDF um placeholder.
 * Quando backend estiver ligado (`USE_MOCK = false`), basta trocar a URL
 * da `src` por `/api/materiais/:pastaId/arquivos/:id/preview`.
 */

import { el } from "../utils/dom.js";
import { icon } from "./icons.js";
import { formatDate } from "../utils/format.js";
import { showError, showSuccess } from "./toast.js";
import { ERROS, EMPREENDIMENTO, mensagemErro } from "../config/copy.js";
import { ERROR_CODES } from "../config/constants.js";
import { baixarENomearArquivo } from "../services/arquivos.js";

let activePreview = null;
let onKeyDown = null;

/**
 * Abre o preview de um arquivo.
 * @param {object} opts
 * @param {string} opts.pastaId
 * @param {Array<{id, nome, tipo, tamanho, updatedAt}>} opts.arquivos Lista de arquivos da pasta
 * @param {number} opts.indiceInicial Índice do arquivo selecionado
 */
export function abrirPreview({ pastaId, arquivos, indiceInicial = 0 }) {
  if (activePreview) fecharPreview();

  let index = Math.max(0, Math.min(indiceInicial, arquivos.length - 1));

  const overlay = el("div", { class: "fp", role: "dialog", "aria-modal": "true", "aria-label": "Visualização do arquivo" });

  const nomeEl = el("div", { class: "fp-nome" }, "");
  const subEl  = el("div", { class: "fp-sub" }, "");

  const btnBaixar = el("button",
    { type: "button", class: "fp-btn", "aria-label": "Baixar arquivo", title: "Baixar" },
    icon("download"),
  );
  const btnFechar = el("button",
    { type: "button", class: "fp-btn", "aria-label": "Fechar", title: "Fechar" },
    icon("close"),
  );

  const head = el("div", { class: "fp-head" },
    el("div", { class: "fp-meta" }, subEl, nomeEl),
    el("div", { class: "fp-actions" }, btnBaixar, btnFechar),
  );

  const body = el("div", { class: "fp-body" });

  const btnPrev = el("button",
    { type: "button", class: "fp-nav fp-nav-prev", "aria-label": "Arquivo anterior" },
    icon("arrow_back"),
  );
  const btnNext = el("button",
    { type: "button", class: "fp-nav fp-nav-next", "aria-label": "Próximo arquivo" },
    icon("arrow_back"),
  );

  const footer = el("div", { class: "fp-foot" }, "");

  overlay.append(head, body, footer);
  if (arquivos.length > 1) { body.append(btnPrev, btnNext); }

  function render() {
    const arq = arquivos[index];
    nomeEl.textContent = arq.nome;
    subEl.textContent = `${formatarTamanho(arq.tamanho)} · ${formatDate(arq.updatedAt)}`;
    footer.textContent = arquivos.length > 1
      ? `Arquivo ${index + 1} de ${arquivos.length} — Esc para fechar · ← → para navegar`
      : `Esc para fechar`;

    // Remove conteúdo antigo (mantém setas)
    [...body.childNodes].forEach((n) => {
      if (n !== btnPrev && n !== btnNext) body.removeChild(n);
    });

    const view = renderConteudo(arq, pastaId);
    body.appendChild(view);

    btnPrev.setAttribute("aria-disabled", index === 0 ? "true" : "false");
    btnNext.setAttribute("aria-disabled", index === arquivos.length - 1 ? "true" : "false");
  }

  function prev() { if (index > 0) { index--; render(); } }
  function next() { if (index < arquivos.length - 1) { index++; render(); } }

  btnPrev.addEventListener("click", prev);
  btnNext.addEventListener("click", next);
  btnFechar.addEventListener("click", fecharPreview);

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) fecharPreview();
  });

  btnBaixar.addEventListener("click", async () => {
    const arq = arquivos[index];
    btnBaixar.disabled = true;
    try {
      await baixarENomearArquivo(pastaId, arq.id);
      showSuccess(EMPREENDIMENTO.downloadConcluido);
    } catch (err) {
      showError(err?.code === ERROR_CODES.DOWNLOAD_FALHOU ? ERROS.downloadFalhou : mensagemErro(err));
    } finally {
      btnBaixar.disabled = false;
    }
  });

  onKeyDown = (e) => {
    if (e.key === "Escape") fecharPreview();
    else if (e.key === "ArrowLeft") prev();
    else if (e.key === "ArrowRight") next();
  };
  document.addEventListener("keydown", onKeyDown);

  document.body.appendChild(overlay);
  document.body.style.overflow = "hidden";
  activePreview = overlay;
  render();
  setTimeout(() => btnFechar.focus(), 0);
}

export function fecharPreview() {
  if (!activePreview) return;
  activePreview.remove();
  activePreview = null;
  document.body.style.overflow = "";
  if (onKeyDown) { document.removeEventListener("keydown", onKeyDown); onKeyDown = null; }
}

// -------- Renderização por tipo --------

function renderConteudo(arq, pastaId) {
  const tipo = (arq.tipo || "").toLowerCase();

  if (tipo.startsWith("image/")) {
    return el("img", {
      class: "fp-image",
      alt: arq.nome,
      src: previewImagem(arq, pastaId),
      loading: "eager",
    });
  }

  if (tipo === "application/pdf") {
    return placeholder("pdf", "file_pdf", "Prévia de PDF",
      "No portal real, o PDF é renderizado diretamente neste espaço. Clique em Baixar para obter o arquivo.");
  }

  if (tipo.startsWith("video/")) {
    return el("video", {
      class: "fp-video",
      controls: true,
      playsinline: true,
      src: previewVideoFake(),
      preload: "metadata",
    });
  }

  if (tipo === "application/zip" || tipo === "application/x-zip-compressed") {
    return placeholder("zip", "file_zip", "Arquivo compactado",
      "Arquivos ZIP não têm prévia. Use o botão Baixar para obter o conteúdo.");
  }

  return placeholder("outro", "file", "Prévia não disponível",
    "Este tipo de arquivo não pode ser visualizado no portal. Use o botão Baixar.");
}

function placeholder(variant, iconName, titulo, texto) {
  return el("div", { class: "fp-placeholder" },
    el("div", { class: `fp-placeholder-icon t-${variant}` }, icon(iconName)),
    el("h2", { class: "fp-placeholder-title" }, titulo),
    el("p", { class: "fp-placeholder-text" }, texto),
  );
}

/**
 * Enquanto não temos arquivos reais, cria um SVG data URI colorido
 * com o nome do arquivo no centro (visual decente pra demonstrar o fluxo).
 */
function previewImagem(arq, pastaId) {
  if (arq.thumbnailUrl) return arq.thumbnailUrl;
  const colors = [
    ["#005bf2", "#1a72ff"], ["#10b981", "#047857"],
    ["#f59e0b", "#b45309"], ["#ef4444", "#991b1b"],
    ["#a855f7", "#6b21a8"], ["#0891b2", "#083344"],
    ["#f43f5e", "#881337"], ["#14b8a6", "#0f766e"],
  ];
  // Determinístico a partir do id do arquivo
  const idx = (hashStr(arq.id) % colors.length);
  const [c1, c2] = colors[idx];
  const nome = arq.nome.replace(/</g, "&lt;");
  const svg = `<?xml version="1.0"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1200">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c1}"/>
      <stop offset="1" stop-color="${c2}"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="1200" fill="url(#g)"/>
  <g opacity="0.12" fill="#ffffff">
    <circle cx="300" cy="300" r="180"/>
    <circle cx="1300" cy="900" r="260"/>
    <rect x="900" y="200" width="300" height="300" rx="40"/>
  </g>
  <text x="80" y="1120" font-family="system-ui, sans-serif" font-size="36" font-weight="700" fill="#ffffff" opacity="0.85">${nome}</text>
</svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

function previewVideoFake() {
  // Vídeo embutido: usa um MP4 de exemplo mínimo em base64
  // (quando o backend estiver ligado, trocar por /api/.../preview)
  return "";
}

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) | 0; }
  return Math.abs(h);
}

function formatarTamanho(bytes) {
  if (!bytes || bytes < 0) return "—";
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}
