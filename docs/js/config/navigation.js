/**
 * Navegação do portal e do painel de gestão.
 * Novos módulos (Galeria, Premiações, Eventos) entram só adicionando um item aqui.
 */

import { NAV, GESTAO } from "./copy.js";
import { PROFILES } from "./constants.js";

/** Menu principal (corretor, imobiliária, equipe FAJ). */
export const MAIN_NAV = [
  { key: "inicio",       label: NAV.inicio,       icon: "home",   route: "/inicio",       profiles: ["*"] },
  { key: "produtos",     label: NAV.produtos,     icon: "boxes",  route: "/produtos",     profiles: ["*"] },
  { key: "agenda",       label: NAV.agenda,       icon: "calendar", route: "/agenda",     profiles: ["*"] },
  { key: "comunicados",  label: NAV.comunicados,  icon: "bell-plus", route: "/comunicados", profiles: ["*"] },
  {
    key: "gestao",
    label: NAV.gestao,
    icon: "shield",
    route: "/gestao",
    profiles: [PROFILES.ADMIN, PROFILES.GESTOR_COMERCIAL, PROFILES.MARKETING],
  },
];

/** Menu do painel de gestão (filtrado por permissão por módulo). */
export const GESTAO_NAV = [
  { key: "empreendimentos", label: GESTAO.menu.empreendimentos, icon: "building",  route: "/gestao/empreendimentos", modulo: "empreendimentos" },
  { key: "materiais",       label: GESTAO.menu.materiais,       icon: "folder",    route: "/gestao/materiais",       modulo: "materiais" },
  { key: "comunicados",     label: GESTAO.menu.comunicados,     icon: "bell-plus", route: "/gestao/comunicados",     modulo: "comunicados" },
  { key: "agenda",          label: GESTAO.menu.agenda,          icon: "calendar",  route: "/gestao/agenda",          modulo: "agenda" },
  { key: "imobiliarias",    label: GESTAO.menu.imobiliarias,    icon: "users",     route: "/gestao/imobiliarias",    modulo: "imobiliarias" },
  { key: "equipe",          label: GESTAO.menu.equipe,          icon: "shield",    route: "/gestao/equipe",          modulo: "equipe" },
  { key: "uso",             label: GESTAO.menu.uso,             icon: "chart",     route: "/gestao/uso",             modulo: "uso" },
];

/** Itens da bottom-nav no celular. Herda do MAIN_NAV mantendo a ordem. */
export const BOTTOM_NAV_KEYS = ["inicio", "produtos", "agenda", "comunicados", "gestao"];

/** Filtra MAIN_NAV pelo perfil atual. */
export function visibleMainNav(profile) {
  if (!profile) return [];
  return MAIN_NAV.filter((item) =>
    item.profiles.includes("*") || item.profiles.includes(profile)
  );
}

/** Filtra GESTAO_NAV pelas permissões do membro. */
export function visibleGestaoNav(permissions) {
  if (!permissions) return [];
  return GESTAO_NAV.filter((item) => permissions[item.modulo] && permissions[item.modulo] !== "sem_acesso");
}
