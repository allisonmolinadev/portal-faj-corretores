/**
 * Helpers de DOM e template seguro.
 * O helper `html` escapa automaticamente qualquer interpolação,
 * exceto quando o valor é um Node, DocumentFragment ou um array deles.
 */

const AMP  = /&/g;
const LT   = /</g;
const GT   = />/g;
const QUOT = /"/g;
const APOS = /'/g;

export function escape(value) {
  if (value == null) return "";
  return String(value)
    .replace(AMP, "&amp;")
    .replace(LT, "&lt;")
    .replace(GT, "&gt;")
    .replace(QUOT, "&quot;")
    .replace(APOS, "&#39;");
}

const MARKER = "__faj_node_";

/**
 * Tagged template literal que devolve um DocumentFragment.
 * Interpolações comuns são escapadas. Para incluir um Node sem escape,
 * passe o próprio Node (ou array de Nodes) — o helper insere via DOM.
 *
 * Uso:
 *   const frag = html`<p class="x">Olá, ${nome}!</p>`;
 *   root.appendChild(frag);
 */
export function html(strings, ...values) {
  const nodes = new Map();
  let out = "";

  strings.forEach((str, i) => {
    out += str;
    if (i < values.length) {
      const v = values[i];
      if (v == null || v === false) {
        // nada
      } else if (v instanceof Node || v instanceof DocumentFragment) {
        const key = MARKER + i;
        nodes.set(key, [v]);
        out += `<template data-marker="${key}"></template>`;
      } else if (Array.isArray(v) && v.every((n) => n instanceof Node)) {
        const key = MARKER + i;
        nodes.set(key, v);
        out += `<template data-marker="${key}"></template>`;
      } else if (Array.isArray(v)) {
        out += v.map(escape).join("");
      } else {
        out += escape(v);
      }
    }
  });

  const tpl = document.createElement("template");
  tpl.innerHTML = out.trim();

  const markers = tpl.content.querySelectorAll("template[data-marker]");
  markers.forEach((m) => {
    const key = m.getAttribute("data-marker");
    const children = nodes.get(key) || [];
    const parent = m.parentNode;
    children.forEach((n) => parent.insertBefore(n, m));
    parent.removeChild(m);
  });

  return tpl.content;
}

/** Cria um elemento, com atributos e filhos. */
export function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === "class" || k === "className") {
      node.className = v;
    } else if (k === "dataset") {
      Object.assign(node.dataset, v);
    } else if (k.startsWith("on") && typeof v === "function") {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (v === true) {
      node.setAttribute(k, "");
    } else {
      node.setAttribute(k, String(v));
    }
  }
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

export function clearChildren(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

export function delegate(root, event, selector, handler) {
  root.addEventListener(event, (e) => {
    const target = e.target.closest(selector);
    if (target && root.contains(target)) handler(e, target);
  });
}

/** Remove acentos e normaliza para busca. */
export function normalize(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}
