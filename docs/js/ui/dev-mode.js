/**
 * Painel flutuante do modo dev. Habilitado com `?dev=1` na URL.
 * Permite alternar perfil e cenário sem recarregar a página.
 */

import { el } from "../utils/dom.js";
import { getState, setDevProfile, setDevScenario, setSession } from "../state/store.js";
import { DEV_PROFILES, DEV_SCENARIOS, USUARIOS_MOCK } from "../mock/usuarios.js";
import { STORAGE_KEYS } from "../config/constants.js";

export function mountDevPanel() {
  if (!getState().dev.enabled) return;

  const collapsed = localStorage.getItem(STORAGE_KEYS.devPanelCollapsed) === "1";

  const head = el(
    "button",
    {
      class: "dev-panel-head",
      "aria-expanded": collapsed ? "false" : "true",
    },
    el("span", { class: "dev-panel-tag" }, "Modo dev"),
    el("span", { class: "dev-panel-chev" }, collapsed ? "▴" : "▾")
  );

  const selProfile = el("select", { "aria-label": "Perfil simulado" },
    ...DEV_PROFILES.map((p) => el("option", { value: p.value }, p.label))
  );
  selProfile.value = getState().dev.profile;
  selProfile.addEventListener("change", () => {
    setDevProfile(selProfile.value);
    applyProfileToSession();
  });

  const selScenario = el("select", { "aria-label": "Cenário" },
    ...DEV_SCENARIOS.map((s) => el("option", { value: s.value }, s.label))
  );
  selScenario.value = getState().dev.scenario;
  selScenario.addEventListener("change", () => {
    setDevScenario(selScenario.value);
    syncWarn();
  });

  const resetBtn = el(
    "button",
    {
      class: "btn btn-ghost btn-sm",
      onclick: () => {
        for (const k of Object.values(STORAGE_KEYS)) localStorage.removeItem(k);
        location.reload();
      },
    },
    "Zerar preferências"
  );

  const body = el(
    "div",
    { class: "dev-panel-body" },
    el("div", { class: "dev-panel-row" }, el("label", null, "Perfil"), selProfile),
    el("div", { class: "dev-panel-row" }, el("label", null, "Cenário"), selScenario),
    resetBtn
  );

  const panel = el(
    "aside",
    {
      class: "dev-panel",
      role: "complementary",
      "aria-label": "Modo de desenvolvimento",
      dataset: { collapsed: collapsed ? "true" : "false" },
    },
    head,
    body
  );

  head.addEventListener("click", () => {
    const now = panel.dataset.collapsed === "true";
    panel.dataset.collapsed = now ? "false" : "true";
    head.setAttribute("aria-expanded", now ? "true" : "false");
    localStorage.setItem(STORAGE_KEYS.devPanelCollapsed, now ? "0" : "1");
  });

  function syncWarn() {
    const warn = getState().dev.scenario && getState().dev.scenario !== "normal";
    panel.dataset.warn = warn ? "true" : "false";
  }
  syncWarn();

  document.body.appendChild(panel);
}

export function applyProfileToSession() {
  const key = getState().dev.profile;
  const u = USUARIOS_MOCK[key] || USUARIOS_MOCK.corretor_simples;
  setSession({ ...u });
}
