/**
 * Membros da equipe FAJ com os 3 perfis-base e permissões ajustadas
 * item a item (demonstra que o perfil-base só preenche e cada pessoa
 * pode ser ajustada).
 */

import { PROFILES, PERMS } from "../config/constants.js";

const V = PERMS.VER;
const E = PERMS.EDITAR;
const SA = PERMS.SEM_ACESSO;

export const MEMBROS_EQUIPE = [
  {
    id: "mb-10",
    nome: "Eduardo Duarte",
    email: "eduardo@fajempreendimentos.com.br",
    perfilBase: "admin",
    perfil: PROFILES.ADMIN,
    status: "ativo",
    createdAt: "2025-10-01T10:00:00-03:00",
    lastLoginAt: "2026-11-06T08:00:00-03:00",
    permissions: {
      empreendimentos: E, materiais: E, comunicados: E, agenda: E,
      imobiliarias: E, equipe: E, uso: E,
    },
  },
  {
    id: "mb-11",
    nome: "Marcos Lima",
    email: "marcos@fajempreendimentos.com.br",
    perfilBase: "gestor_comercial",
    perfil: PROFILES.GESTOR_COMERCIAL,
    status: "ativo",
    createdAt: "2025-10-15T10:00:00-03:00",
    lastLoginAt: "2026-11-06T07:30:00-03:00",
    permissions: {
      empreendimentos: V, materiais: V, comunicados: E, agenda: E,
      imobiliarias: E, equipe: SA, uso: E,
    },
  },
  {
    id: "mb-12",
    nome: "Júlia Rocha",
    email: "julia@fajempreendimentos.com.br",
    perfilBase: "marketing",
    perfil: PROFILES.MARKETING,
    status: "ativo",
    createdAt: "2026-01-20T10:00:00-03:00",
    lastLoginAt: "2026-11-05T15:00:00-03:00",
    permissions: {
      empreendimentos: E, materiais: E, comunicados: E, agenda: E,
      imobiliarias: V, equipe: SA, uso: V,
    },
  },
  {
    id: "mb-13",
    nome: "Carla Vasconcelos",
    email: "carla@fajempreendimentos.com.br",
    perfilBase: "marketing",
    perfil: PROFILES.MARKETING,
    status: "ativo",
    createdAt: "2026-04-10T10:00:00-03:00",
    lastLoginAt: "2026-11-02T10:00:00-03:00",
    // ajuste individual: pode editar agenda, mas só vê materiais
    permissions: {
      empreendimentos: V, materiais: V, comunicados: E, agenda: E,
      imobiliarias: SA, equipe: SA, uso: SA,
    },
  },
  {
    id: "mb-14",
    nome: "Renato Sabino",
    email: "renato@fajempreendimentos.com.br",
    perfilBase: "gestor_comercial",
    perfil: PROFILES.GESTOR_COMERCIAL,
    status: "ativo",
    createdAt: "2026-07-01T10:00:00-03:00",
    lastLoginAt: "2026-10-30T09:00:00-03:00",
    permissions: {
      empreendimentos: V, materiais: V, comunicados: V, agenda: V,
      imobiliarias: V, equipe: SA, uso: V,
    },
  },
];

export function membroPorId(id) {
  return MEMBROS_EQUIPE.find((m) => m.id === id) || null;
}
