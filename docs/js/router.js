/**
 * Roteador por hash, com guardas por perfil/permissão.
 *
 * Rotas são declaradas como { path, title, fase, render, auth, perfis, modulo }.
 *   - `path` pode conter parâmetros `:id`.
 *   - `auth: false` significa pública (login, redefinição de senha).
 *   - `perfis` restringe a lista de perfis-base.
 *   - `modulo` (opcional) exige permissão != "sem_acesso" no módulo do painel.
 */

import { getState, subscribe } from "./state/store.js";
import { renderPlaceholder } from "./pages/placeholder.js";
import { renderNotFound } from "./pages/not-found.js";
import { renderLogin } from "./pages/login.js";
import { renderEsqueciSenha } from "./pages/esqueci-senha.js";
import { renderCriarSenha } from "./pages/criar-senha.js";
import { renderInicio } from "./pages/inicio.js";
import { renderNotificacoes } from "./pages/notificacoes.js";
import { renderProdutos } from "./pages/produtos.js";
import { renderEmpreendimento } from "./pages/empreendimento.js";
import { renderComunicados } from "./pages/comunicados.js";
import { renderComunicado } from "./pages/comunicado.js";
import { renderAgenda } from "./pages/agenda.js";
import { renderCompromisso } from "./pages/compromisso.js";
import { renderPerfil } from "./pages/perfil.js";
import { renderGestaoHome } from "./pages/gestao/home.js";
import { renderGestaoEmpreendimentos, renderGestaoEmpreendimentoForm } from "./pages/gestao/empreendimentos.js";
import { renderGestaoMateriais, renderGestaoMaterialForm } from "./pages/gestao/materiais.js";
import { renderGestaoComunicadosPainel, renderGestaoComunicadoForm } from "./pages/gestao/comunicados.js";
import { renderGestaoAgendaPainel, renderGestaoAgendaForm } from "./pages/gestao/agenda.js";
import { renderGestaoImobiliarias, renderGestaoImobiliariaForm, renderGestaoCorretorForm } from "./pages/gestao/imobiliarias.js";
import { renderGestaoEquipe, renderGestaoEquipeForm } from "./pages/gestao/equipe.js";
import { renderGestaoUso } from "./pages/gestao/uso.js";
import { renderDesignSystem } from "./pages/design-system.js";
import { PROFILES } from "./config/constants.js";
import { NAV, GESTAO, APP } from "./config/copy.js";

const ROUTES = [
  { path: "/entrar",         title: "Entrar",            auth: false, render: () => renderLogin() },
  { path: "/esqueci-senha",   title: "Redefinir senha",   auth: false, render: () => renderEsqueciSenha() },
  { path: "/criar-senha",     title: "Criar nova senha",  auth: false, render: () => renderCriarSenha() },

  { path: "/inicio",       title: NAV.inicio,       render: () => renderInicio() },
  { path: "/notificacoes", title: NAV.notificacoes, render: () => renderNotificacoes() },
  { path: "/produtos",     title: NAV.produtos,     render: () => renderProdutos() },
  { path: "/produtos/:id", title: "Empreendimento", render: (params) => renderEmpreendimento(params) },
  { path: "/comunicados",  title: NAV.comunicados,  render: () => renderComunicados() },
  { path: "/comunicados/:id", title: "Comunicado",   render: (params) => renderComunicado(params) },
  { path: "/agenda",       title: NAV.agenda,       render: () => renderAgenda() },
  { path: "/agenda/:id",   title: "Compromisso",    render: (params) => renderCompromisso(params) },
  { path: "/perfil",       title: NAV.perfil,       render: () => renderPerfil() },

  { path: "/gestao",                             title: NAV.gestao,                 perfis: [PROFILES.ADMIN, PROFILES.GESTOR_COMERCIAL, PROFILES.MARKETING], render: () => renderGestaoHome() },

  { path: "/gestao/empreendimentos",             title: GESTAO.menu.empreendimentos, modulo: "empreendimentos", render: () => renderGestaoEmpreendimentos() },
  { path: "/gestao/empreendimentos/novo",        title: GESTAO.empreendimentos.novo, modulo: "empreendimentos", render: () => renderGestaoEmpreendimentoForm({}) },
  { path: "/gestao/empreendimentos/:id/editar",  title: "Editar empreendimento",     modulo: "empreendimentos", render: (p) => renderGestaoEmpreendimentoForm(p) },

  { path: "/gestao/materiais",            title: GESTAO.menu.materiais,     modulo: "materiais",   render: () => renderGestaoMateriais() },
  { path: "/gestao/materiais/novo",       title: GESTAO.materiais.novo,     modulo: "materiais",   render: () => renderGestaoMaterialForm({}) },
  { path: "/gestao/materiais/:id/editar", title: "Editar material",         modulo: "materiais",   render: (p) => renderGestaoMaterialForm(p) },

  { path: "/gestao/comunicados",            title: GESTAO.menu.comunicados, modulo: "comunicados", render: () => renderGestaoComunicadosPainel() },
  { path: "/gestao/comunicados/novo",       title: GESTAO.comunicados.novo, modulo: "comunicados", render: () => renderGestaoComunicadoForm({}) },
  { path: "/gestao/comunicados/:id/editar", title: "Editar comunicado",     modulo: "comunicados", render: (p) => renderGestaoComunicadoForm(p) },

  { path: "/gestao/agenda",             title: GESTAO.menu.agenda,  modulo: "agenda", render: () => renderGestaoAgendaPainel() },
  { path: "/gestao/agenda/novo",        title: GESTAO.agenda.novo,  modulo: "agenda", render: () => renderGestaoAgendaForm({}) },
  { path: "/gestao/agenda/:id/editar",  title: "Editar compromisso",modulo: "agenda", render: (p) => renderGestaoAgendaForm(p) },

  { path: "/gestao/imobiliarias",             title: GESTAO.menu.imobiliarias, modulo: "imobiliarias", render: () => renderGestaoImobiliarias() },
  { path: "/gestao/imobiliarias/novo",        title: GESTAO.imobiliarias.novaImobiliaria, modulo: "imobiliarias", render: () => renderGestaoImobiliariaForm({}) },
  { path: "/gestao/imobiliarias/:id/editar",  title: "Editar imobiliária",     modulo: "imobiliarias", render: (p) => renderGestaoImobiliariaForm(p) },
  { path: "/gestao/corretores/novo",          title: GESTAO.imobiliarias.novoCorretor, modulo: "imobiliarias", render: () => renderGestaoCorretorForm({}) },
  { path: "/gestao/corretores/:id/editar",    title: "Editar corretor",         modulo: "imobiliarias", render: (p) => renderGestaoCorretorForm(p) },

  { path: "/gestao/equipe",            title: GESTAO.menu.equipe, modulo: "equipe", render: () => renderGestaoEquipe() },
  { path: "/gestao/equipe/novo",       title: GESTAO.equipe.novo, modulo: "equipe", render: () => renderGestaoEquipeForm({}) },
  { path: "/gestao/equipe/:id/editar", title: "Editar membro",    modulo: "equipe", render: (p) => renderGestaoEquipeForm(p) },

  { path: "/gestao/uso", title: GESTAO.menu.uso, modulo: "uso", render: () => renderGestaoUso() },

  { path: "/dev/design-system", title: "Design system", render: () => renderDesignSystem() },
];

function matchRoute(path) {
  for (const route of ROUTES) {
    const params = matchPath(route.path, path);
    if (params) return { route, params };
  }
  return null;
}

function matchPath(pattern, path) {
  const pp = pattern.split("/").filter(Boolean);
  const ap = path.split("/").filter(Boolean);
  if (pp.length !== ap.length) return null;
  const params = {};
  for (let i = 0; i < pp.length; i++) {
    if (pp[i].startsWith(":")) params[pp[i].slice(1)] = decodeURIComponent(ap[i]);
    else if (pp[i] !== ap[i]) return null;
  }
  return params;
}

function guard(route) {
  const session = getState().session;

  if (route.auth === false) {
    // Já logado tentando ir pra /entrar etc.
    if (session) return { redirect: "/inicio" };
    return { ok: true };
  }
  if (!session) return { redirect: "/entrar" };

  if (route.perfis && !route.perfis.includes(session.perfil)) {
    return { redirect: "/inicio" };
  }
  if (route.modulo) {
    const perm = session.permissions?.[route.modulo];
    if (!perm || perm === "sem_acesso") return { redirect: "/inicio" };
  }
  return { ok: true };
}

export function navigate(path) {
  location.hash = "#" + path;
}

export function currentPath() {
  const h = location.hash.replace(/^#/, "").split("?")[0];
  return h || "/inicio";
}

export function startRouter({ onRender }) {
  function run() {
    const path = currentPath();
    const match = matchRoute(path);

    if (!match) {
      document.title = "Página não encontrada · " + APP.nome;
      onRender(renderNotFound(), { route: null, path, isPublic: false });
      return;
    }

    const g = guard(match.route);
    if (g.redirect) {
      navigate(g.redirect);
      return;
    }

    const isPublic = match.route.auth === false;
    document.title = (match.route.title || "") + " · " + APP.nome;
    onRender(match.route.render(match.params), { route: match.route, params: match.params, path, isPublic });
  }

  window.addEventListener("hashchange", run);
  subscribe(run);

  if (!location.hash) {
    // Primeira abertura — a decisão de rota default depende da sessão,
    // feita no main.js. Aqui garantimos que algo é rodado.
    run();
  } else {
    run();
  }
}
