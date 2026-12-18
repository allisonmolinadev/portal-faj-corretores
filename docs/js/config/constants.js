/** Flags globais e constantes do portal. */

/** true = usa `js/mock/*` com atraso simulado. false = chama api.js. */
export const USE_MOCK = true;

/** Base URL da API real (usada quando USE_MOCK = false). */
export const API_BASE = "/api";

/** Atraso simulado dos serviços mock (ms). */
export const MOCK_DELAY = { min: 300, max: 700 };

/**
 * Data "hoje" fixa para testes. Null = Date.now().
 * Ajuste para garantir que selos "Novo"/"Atualizado" (7 dias) apareçam.
 */
export const TODAY_OVERRIDE = "2026-11-06T12:00:00-03:00";

/** Situação comercial do empreendimento: ordem de exibição em Produtos e no Início (sem situação vem depois). */
export const SITUACOES_EMPREENDIMENTO = ["lancamento", "pre_lancamento"];
/** Todas as situações possíveis (em_obras só aparece no bloco de obra, sem selo). */
export const SITUACOES_TODAS = ["lancamento", "pre_lancamento", "em_obras"];

/** Tipos de produto, na ordem dos chips do filtro em Produtos. */
export const TIPOS_EMPREENDIMENTO = ["casa", "apartamento", "loteamento", "studio", "sala_comercial"];

/** Etapas da obra, na ordem de exibição. */
export const ETAPAS_OBRA = ["infraestrutura", "fundacao", "estrutura", "acabamento"];

/** Janela em dias dos selos "Novo" e "Atualizado". */
export const WINDOW_NOVIDADE_DIAS = 7;

/** Chaves do localStorage (só preferências de UI). */
export const STORAGE_KEYS = {
  theme: "faj.theme",                   // "light" | "dark" | "auto"
  avisoAtalhoDispensado: "faj.aviso-atalho-dispensado",
  avisoPrivacidadeAceito: "faj.aviso-privacidade-aceito",
  devProfile: "faj.dev.profile",
  devScenario: "faj.dev.scenario",
  devPanelCollapsed: "faj.dev.panel-collapsed",
};

/** Perfis base do portal. */
export const PROFILES = {
  CORRETOR: "corretor",
  IMOBILIARIA: "imobiliaria",
  ADMIN: "admin",                        // Administrador geral
  GESTOR_COMERCIAL: "gestor_comercial",
  MARKETING: "marketing",
};

/** Permissões por módulo. */
export const PERMS = {
  SEM_ACESSO: "sem_acesso",
  VER: "ver",
  EDITAR: "editar",
};

/** Módulos do painel de gestão. */
export const GESTAO_MODULOS = [
  "empreendimentos",
  "materiais",
  "comunicados",
  "agenda",
  "imobiliarias",
  "equipe",
  "uso",
];

/** Rotas públicas (sem sessão). */
export const PUBLIC_ROUTES = ["/entrar", "/esqueci-senha", "/criar-senha"];

/** Códigos de erro padronizados que o backend deve emitir. */
export const ERROR_CODES = {
  LOGIN_INVALIDO: "LOGIN_INVALIDO",
  ACESSO_DESATIVADO: "ACESSO_DESATIVADO",
  SESSAO_EXPIRADA: "SESSAO_EXPIRADA",
  SEM_INTERNET: "SEM_INTERNET",
  DOWNLOAD_FALHOU: "DOWNLOAD_FALHOU",
  NAO_ENCONTRADO: "NAO_ENCONTRADO",
  DRIVE_NAO_ENCONTRADO: "DRIVE_NAO_ENCONTRADO",
  VALIDACAO: "VALIDACAO",
};
