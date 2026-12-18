/**
 * Regras de visibilidade centrais. Todo filtro de "quem vê o quê" acontece
 * aqui — telas e outros serviços só consomem estas funções.
 *
 * Este módulo é usado pelos serviços no modo mock; no backend, as mesmas
 * regras devem ser aplicadas no servidor (o frontend é só UX, nunca
 * segurança).
 */

import { PROFILES } from "../config/constants.js";
import { EMPREENDIMENTOS } from "../mock/empreendimentos.js";
import { IMOBILIARIAS, imobiliariaPorId } from "../mock/imobiliarias.js";

/** É um login "de corretor" ou "de imobiliária" (área do corretor)? */
export function isAreaCorretor(session) {
  return session?.perfil === PROFILES.CORRETOR || session?.perfil === PROFILES.IMOBILIARIA;
}

export function isEquipeFaj(session) {
  return session?.perfil === PROFILES.ADMIN
      || session?.perfil === PROFILES.GESTOR_COMERCIAL
      || session?.perfil === PROFILES.MARKETING;
}

/** Imobiliária efetiva da sessão (corretor → sua; imobiliária → ela mesma; equipe FAJ → null). */
export function imobiliariaDaSessao(session) {
  if (!session) return null;
  if (isAreaCorretor(session) && session.imobiliaria) {
    return imobiliariaPorId(session.imobiliaria.id) || session.imobiliaria;
  }
  return null;
}

/**
 * Empreendimentos visíveis para a sessão.
 * - Equipe FAJ: tudo (ativos e inativos).
 * - Área do corretor: só ativos, só linhas liberadas da imobiliária,
 *   restringidos por `produtosEspecificos` quando houver.
 */
export function empreendimentosVisiveis(session) {
  if (isEquipeFaj(session)) return EMPREENDIMENTOS.slice();

  const im = imobiliariaDaSessao(session);
  if (!im) return [];

  const ativos = EMPREENDIMENTOS.filter((e) => e.status === "ativo");
  const porLinha = ativos.filter((e) => e.devTeste || im.linhas.includes(e.linhaId));

  if (!im.produtosEspecificos || im.produtosEspecificos.length === 0) return porLinha;
  return porLinha.filter((e) => e.devTeste || im.produtosEspecificos.includes(e.id));
}

/** Linhas visíveis para a sessão (filtradas pela imobiliária). */
export function linhasVisiveis(session) {
  const vis = empreendimentosVisiveis(session);
  const ids = new Set(vis.map((e) => e.linhaId));
  return [...ids];
}

/** Um empreendimento é visível para a sessão? */
export function podeVerEmpreendimento(session, empreendimentoId) {
  return empreendimentosVisiveis(session).some((e) => e.id === empreendimentoId);
}

/** Comunicado visível? Aplica destinatários e expiração. */
export function comunicadoVisivel(session, comunicado, { agora = new Date() } = {}) {
  if (isEquipeFaj(session)) return true;

  const im = imobiliariaDaSessao(session);
  if (!im) return false;

  const paraMim = comunicado.enviarPara === "todas"
    || (Array.isArray(comunicado.enviarPara) && comunicado.enviarPara.includes(im.id));
  if (!paraMim) return false;

  if (comunicado.saiDoArEm && new Date(comunicado.saiDoArEm) < agora) return false;
  return true;
}

/** Compromisso visível? Treinamentos exigem convite explícito. */
export function compromissoVisivel(session, compromisso) {
  if (isEquipeFaj(session)) return true;
  const im = imobiliariaDaSessao(session);
  if (!im) return false;

  const convidados = compromisso.imobiliariasConvidadas || [];
  if (compromisso.tipo === "treinamento") {
    return convidados.includes(im.id);
  }
  if (convidados.length === 0) return true;
  return convidados.includes(im.id);
}

/** Corretor "corrente" da sessão (ou null para imobiliária/equipe). */
export function corretorIdDaSessao(session) {
  if (session?.perfil !== PROFILES.CORRETOR) return null;
  return session.id || null;
}

/** Lista de imobiliárias (gestão). Equipe FAJ vê tudo. Fora disso, só a própria. */
export function imobiliariasVisiveis(session) {
  if (isEquipeFaj(session)) return IMOBILIARIAS.slice();
  const im = imobiliariaDaSessao(session);
  return im ? [im] : [];
}
