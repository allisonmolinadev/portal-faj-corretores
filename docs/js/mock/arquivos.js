/**
 * Arquivos individuais dentro de cada "pasta" do Drive.
 * Geramos automaticamente uma lista plausível por categoria para TODOS os
 * materiais cadastrados (quando `arquivo != null`) e para todas as pastas
 * mensais de fotos de obra.
 *
 * Tipos reconhecidos: image/jpeg, image/png, application/pdf, video/mp4,
 * application/zip.
 */

import { MATERIAIS } from "./materiais.js";
import { FOTOS_OBRA } from "./fotos-obra.js";
import { ARQUIVOS_REAIS } from "./arquivos-reais.js";

const img = "image/jpeg";
const png = "image/png";
const pdf = "application/pdf";
const mp4 = "video/mp4";
const zip = "application/zip";

/** Pseudo-random determinístico por string (pra os mocks serem estáveis entre reloads). */
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return Math.abs(h);
}
function rand(seed, min, max) { return min + (hash(seed) % (max - min + 1)); }
function kb(x)  { return Math.round(x * 1024); }
function mb(x)  { return Math.round(x * 1024 * 1024); }

function dias(isoStr, offsetDias, minutos = 0) {
  const d = new Date(isoStr);
  d.setDate(d.getDate() + offsetDias);
  d.setMinutes(d.getMinutes() + minutos);
  return d.toISOString();
}

function gerarBook(prefix, nomeEmp, updatedAt) {
  const base = nomeEmp.replace(/\s+/g, " ").trim();
  return [
    { id: `${prefix}-1`, nome: `Book ${base} — completo.pdf`, tipo: pdf, tamanho: mb(6 + (hash(prefix) % 8)), updatedAt },
    { id: `${prefix}-2`, nome: `Encarte apresentação.pdf`,    tipo: pdf, tamanho: mb(2 + (hash(prefix + "2") % 3)), updatedAt: dias(updatedAt, 0, 5) },
    { id: `${prefix}-3`, nome: `Tabela de valores.pdf`,       tipo: pdf, tamanho: kb(220 + (hash(prefix + "3") % 400)), updatedAt: dias(updatedAt, 0, 10) },
  ];
}

function gerar3D(prefix, nomeEmp, updatedAt) {
  const base = nomeEmp.trim();
  return [
    { id: `${prefix}-1`, nome: `${base} — fachada frontal.png`, tipo: png, tamanho: mb(3 + (hash(prefix) % 3)),     updatedAt },
    { id: `${prefix}-2`, nome: `${base} — fachada noturna.png`, tipo: png, tamanho: mb(4 + (hash(prefix + "2") % 3)), updatedAt: dias(updatedAt, 0, 2) },
    { id: `${prefix}-3`, nome: `Apartamento tipo — sala.png`,   tipo: png, tamanho: mb(3 + (hash(prefix + "3") % 3)), updatedAt: dias(updatedAt, 0, 4) },
    { id: `${prefix}-4`, nome: `Apartamento tipo — cozinha.png`,tipo: png, tamanho: mb(3 + (hash(prefix + "4") % 3)), updatedAt: dias(updatedAt, 0, 6) },
    { id: `${prefix}-5`, nome: `Área de lazer — piscina.png`,   tipo: png, tamanho: mb(4 + (hash(prefix + "5") % 3)), updatedAt: dias(updatedAt, 0, 8) },
    { id: `${prefix}-6`, nome: `Plantas humanizadas.zip`,        tipo: zip, tamanho: mb(12 + (hash(prefix + "6") % 8)), updatedAt: dias(updatedAt, 0, 10) },
  ];
}

function gerarPosts(prefix, nomeEmp, updatedAt) {
  const base = nomeEmp.trim();
  return [
    { id: `${prefix}-1`, nome: `Post feed quadrado — ${base}.png`, tipo: png, tamanho: mb(1 + (hash(prefix) % 2)),     updatedAt },
    { id: `${prefix}-2`, nome: `Story vertical — ${base}.png`,     tipo: png, tamanho: mb(2 + (hash(prefix + "2") % 2)), updatedAt: dias(updatedAt, 0, 5) },
    { id: `${prefix}-3`, nome: `Carrossel — slide 1.png`,           tipo: png, tamanho: mb(1 + (hash(prefix + "3") % 2)), updatedAt: dias(updatedAt, 0, 10) },
    { id: `${prefix}-4`, nome: `Carrossel — slide 2.png`,           tipo: png, tamanho: mb(1 + (hash(prefix + "4") % 2)), updatedAt: dias(updatedAt, 0, 15) },
    { id: `${prefix}-5`, nome: `Anúncio Google 1080x1080.png`,      tipo: png, tamanho: mb(1 + (hash(prefix + "5") % 2)), updatedAt: dias(updatedAt, 0, 20) },
    { id: `${prefix}-6`, nome: `WhatsApp status 1080x1920.png`,     tipo: png, tamanho: kb(600 + (hash(prefix + "6") % 400)), updatedAt: dias(updatedAt, 0, 25) },
    { id: `${prefix}-7`, nome: `Reels 9x16.mp4`,                     tipo: mp4, tamanho: mb(18 + (hash(prefix + "7") % 14)), updatedAt: dias(updatedAt, 0, 30) },
  ];
}

function gerarVideos(prefix, nomeEmp, updatedAt) {
  const base = nomeEmp.trim();
  return [
    { id: `${prefix}-1`, nome: `Vídeo institucional — ${base}.mp4`, tipo: mp4, tamanho: mb(45 + (hash(prefix) % 20)),     updatedAt },
    { id: `${prefix}-2`, nome: `Tour drone — ${base}.mp4`,          tipo: mp4, tamanho: mb(60 + (hash(prefix + "2") % 30)), updatedAt: dias(updatedAt, 0, 15) },
    { id: `${prefix}-3`, nome: `Depoimento cliente.mp4`,             tipo: mp4, tamanho: mb(30 + (hash(prefix + "3") % 15)), updatedAt: dias(updatedAt, 0, 30) },
  ];
}

function gerarFotosObra(prefix, nomeEmp, updatedAt) {
  const base = nomeEmp.replace(/\s+/g, "_");
  const n = 6 + rand(prefix, 0, 4); // entre 6 e 10 fotos
  const arquivos = [];
  for (let i = 1; i <= n; i++) {
    arquivos.push({
      id: `${prefix}-${i}`,
      nome: `${base}_${String(i).padStart(4, "0")}.jpg`,
      tipo: img,
      tamanho: mb(1 + (hash(prefix + i) % 3)),
      updatedAt: dias(updatedAt, 0, (i - 1) * 3),
    });
  }
  arquivos.push({
    id: `${prefix}-rel`,
    nome: `Relatório mensal.pdf`,
    tipo: pdf,
    tamanho: kb(500 + (hash(prefix + "rel") % 400)),
    updatedAt: dias(updatedAt, 0, 60),
  });
  return arquivos;
}

// -------- Construção do mapa --------

import { empreendimentoPorId } from "./empreendimentos.js";

function nomeEmpreendimento(empId) {
  // Usa o nome oficial do empreendimento em vez de extrair do nome do material
  return empreendimentoPorId(empId)?.nome || empId;
}

export const ARQUIVOS_POR_PASTA = (() => {
  const map = {};
  // Materiais com arquivo (pastas no Drive)
  for (const m of MATERIAIS) {
    if (!m.arquivo) continue;
    if (ARQUIVOS_REAIS[m.id]) { map[m.id] = ARQUIVOS_REAIS[m.id]; continue; }
    const prefix = `a-${m.id}`;
    const empNome = nomeEmpreendimento(m.empreendimentoId);
    switch (m.categoriaId) {
      case "book":   map[m.id] = gerarBook(prefix, empNome, m.updatedAt); break;
      case "tres_d": map[m.id] = gerar3D(prefix, empNome, m.updatedAt); break;
      case "posts":  map[m.id] = gerarPosts(prefix, empNome, m.updatedAt); break;
      case "videos": map[m.id] = gerarVideos(prefix, empNome, m.updatedAt); break;
      default:       map[m.id] = gerarBook(prefix, empNome, m.updatedAt);
    }
  }
  // Fotos de obra (sempre uma pasta mensal)
  for (const f of FOTOS_OBRA) {
    map[f.id] = gerarFotosObra(`a-${f.id}`, f.nomePasta, f.updatedAt);
  }
  return map;
})();

export function arquivosDaPasta(pastaId) {
  return ARQUIVOS_POR_PASTA[pastaId] || [];
}
