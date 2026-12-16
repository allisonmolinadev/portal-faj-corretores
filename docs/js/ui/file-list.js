/** Navegador de pasta: cabeçalho clicável que expande e lista os arquivos. */

import { el } from "../utils/dom.js";
import { icon } from "./icons.js";
import { formatDate } from "../utils/format.js";
import { showError, showSuccess } from "./toast.js";
import { ERROR_CODES } from "../config/constants.js";
import { ERROS, EMPREENDIMENTO, mensagemErro, SISTEMA } from "../config/copy.js";
import { listarArquivos, baixarENomearArquivo } from "../services/arquivos.js";
import { abrirPreview } from "./file-preview.js";

/**
 * Renderiza um card de "pasta" colapsável.
 *
 * @param {object} opts
 * @param {string}   opts.pastaId     id do material ou foto-obra
 * @param {string}   opts.titulo      "Outubro 2026", "Book", "3D", etc.
 * @param {string}   [opts.sub]       descrição secundária
 * @param {Node[]}   [opts.badges]    selos opcionais no cabeçalho
 * @param {string}   [opts.icone]     nome do ícone no quadradinho esquerdo (default: "folder")
 * @param {string}   [opts.textoBaixarPasta] rótulo do botão de baixar tudo
 * @param {function} [opts.onBaixarPasta]    callback do botão de baixar tudo
 */
export function pastaNavegavel({ pastaId, titulo, sub, badges, icone = "folder", textoBaixarPasta, onBaixarPasta }) {
  const list = el("div", { class: "file-list" },
    el("div", { class: "file-list-loading" }, SISTEMA.carregando),
  );

  const chev = el("span", { class: "file-folder-chev" }, icon("chevron_down"));

  const tituloRow = el("div", { class: "file-folder-titulo-row" },
    el("span", { class: "file-folder-nome" }, titulo),
    ...(badges || []),
  );

  const left = el("div", { class: "file-folder-left" },
    el("span", { class: "file-folder-icon" }, icon(icone)),
    el("div", { class: "file-folder-labels" },
      tituloRow,
      sub ? el("div", { class: "file-folder-sub" }, sub) : null,
    ),
  );

  const btnPasta = onBaixarPasta
    ? el("button", { type: "button", class: "btn btn-secondary btn-sm", onclick: (e) => { e.stopPropagation(); onBaixarPasta(); } },
        icon("download"), textoBaixarPasta || EMPREENDIMENTO.baixarFotos)
    : null;

  const head = el("button", { type: "button", class: "file-folder-head" },
    left,
    el("div", { class: "file-folder-actions" }, btnPasta, chev),
  );

  const folder = el("section", { class: "file-folder", dataset: { open: "false" } }, head, list);

  let loaded = false;
  async function load() {
    try {
      const arquivos = await listarArquivos(pastaId);
      if (arquivos.length === 0) {
        list.replaceChildren(el("div", { class: "file-list-empty" }, "Esta pasta está vazia."));
        return;
      }
      const head = el("div", { class: "file-list-head" },
        el("span", { class: "file-list-count" }, `${arquivos.length} ${arquivos.length === 1 ? "arquivo" : "arquivos"}`),
      );
      list.replaceChildren(head, ...arquivos.map((a, i) => itemArquivo(pastaId, a, arquivos, i)));
    } catch (err) {
      list.replaceChildren(el("div", { class: "file-list-empty" }, mensagemErro(err)));
    }
  }

  head.addEventListener("click", async () => {
    const isOpen = folder.dataset.open === "true";
    folder.dataset.open = isOpen ? "false" : "true";
    if (!isOpen && !loaded) {
      loaded = true;
      load();
    }
  });

  return folder;
}

function itemArquivo(pastaId, arq, todos, indice) {
  const tipoCurto = mapTipo(arq.tipo);

  const btn = el("button",
    { type: "button", class: "btn-icon btn-icon-soft", "aria-label": `Baixar ${arq.nome}`, title: "Baixar" },
    icon("download"),
  );
  btn.addEventListener("click", async (e) => {
    e.stopPropagation();
    if (btn.disabled) return;
    btn.disabled = true;
    try {
      await baixarENomearArquivo(pastaId, arq.id);
      showSuccess(EMPREENDIMENTO.downloadConcluido);
    } catch (err) {
      showError(err?.code === ERROR_CODES.DOWNLOAD_FALHOU ? ERROS.downloadFalhou : mensagemErro(err));
    } finally {
      btn.disabled = false;
    }
  });

  const row = el("div",
    {
      class: "file-item is-clickable",
      role: "button",
      tabindex: "0",
      "aria-label": `Visualizar ${arq.nome}`,
    },
    el("span", { class: `file-icon file-icon-${tipoCurto.classe}` }, icon(tipoCurto.icon)),
    el("div", { class: "file-info" },
      el("div", { class: "file-nome", title: arq.nome }, arq.nome),
      el("div", { class: "file-meta" },
        el("span", null, formatarTamanho(arq.tamanho)),
        el("span", null, formatDate(arq.updatedAt)),
      ),
    ),
    btn,
  );

  const abrir = () => abrirPreview({ pastaId, arquivos: todos, indiceInicial: indice });
  row.addEventListener("click", abrir);
  row.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrir(); }
  });

  return row;
}

function mapTipo(mime) {
  if (!mime) return { classe: "outro", icon: "file" };
  if (mime.startsWith("image/")) return { classe: "img", icon: "file_image" };
  if (mime === "application/pdf") return { classe: "pdf", icon: "file_pdf" };
  if (mime.startsWith("video/")) return { classe: "video", icon: "file_video" };
  if (mime === "application/zip" || mime === "application/x-zip-compressed") return { classe: "zip", icon: "file_zip" };
  return { classe: "outro", icon: "file" };
}

function formatarTamanho(bytes) {
  if (!bytes || bytes < 0) return "—";
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}
