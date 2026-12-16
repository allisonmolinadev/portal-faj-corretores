/**
 * Empreendimentos de exemplo.
 * Capas: data URI SVG com gradiente da cor da linha (sem ativos externos).
 * Status "inativo" testa a regra de visibilidade para corretores.
 *
 * Nomes reais dos empreendimentos da FAJ.
 * Distribuição por linha (confirmar com produto):
 *   FAJ Invest (11):  SoHo (4) + Vista9 + Vernazza + Treviso + Padova + Cremona + Carrara + Marsala
 *   FAJ Realiza (5):  Residencial Nápoles, Pádua, Vetorasso, Vilaparecis, Piavon
 */

function capa(cor1, cor2, titulo) {
  const svg = `<?xml version="1.0"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${cor1}"/>
      <stop offset="1" stop-color="${cor2}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="600" fill="url(#g)"/>
  <g opacity="0.14" fill="#ffffff">
    <rect x="80"  y="340" width="120" height="200"/>
    <rect x="220" y="260" width="140" height="280"/>
    <rect x="380" y="200" width="180" height="340"/>
    <rect x="580" y="300" width="140" height="240"/>
  </g>
  <text x="40" y="560" font-family="sans-serif" font-size="22" font-weight="700" fill="#ffffff" opacity="0.8">${titulo}</text>
</svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

export const EMPREENDIMENTOS = [
  {
    id: "emp-01",
    nome: "SoHo Business",
    linhaId: "invest",
    bairro: "Jardim Tarraf",
    cidade: "São José do Rio Preto",
    uf: "SP",
    sobre: "Salas corporativas e escritórios de alto padrão com infraestrutura completa, localizados no coração da Redentora. Projeto arrojado para empresas que buscam endereço de prestígio.",
    etapaAtual: "Alvenaria do 12º pavimento",
    previsaoEntrega: "2027-09-30",
    status: "ativo",
    updatedAt: "2026-11-02T10:30:00-03:00",
    capa: capa("#047857", "#10b981", "SoHo Business"),
  },
  {
    id: "emp-02",
    nome: "SoHo Square",
    linhaId: "invest",
    bairro: "Redentora",
    cidade: "São José do Rio Preto",
    uf: "SP",
    sobre: "Alto padrão na Redentora, com 4 suítes, 3 vagas e rooftop com piscina infinita. Projeto assinado pelo arquiteto Ricardo Costa.",
    etapaAtual: "Fundações concluídas",
    previsaoEntrega: "2028-03-31",
    status: "ativo",
    updatedAt: "2026-10-28T14:00:00-03:00",
    capa: capa("#0f766e", "#14b8a6", "SoHo Square"),
  },
  {
    id: "emp-03",
    nome: "Residencial Vernazza",
    linhaId: "invest",
    bairro: "Jardim Alvorada",
    cidade: "São José do Rio Preto",
    uf: "SP",
    sobre: "Apartamentos compactos de 1 e 2 quartos, ideais para investimento ou primeiro imóvel. Pronto para morar em 2025.",
    etapaAtual: "Entrega realizada",
    previsaoEntrega: "2025-06-30",
    status: "ativo",
    updatedAt: "2026-11-05T09:00:00-03:00",
    capa: capa("#b45309", "#f59e0b", "Vernazza"),
  },
  {
    id: "emp-04",
    nome: "Residencial Treviso",
    linhaId: "invest",
    bairro: "Vila Redentora",
    cidade: "São José do Rio Preto",
    uf: "SP",
    sobre: "Casas em condomínio fechado, 3 e 4 quartos, com área privativa e espaço gourmet. Segurança 24h e lazer completo.",
    etapaAtual: "Infraestrutura em andamento",
    previsaoEntrega: "2027-12-20",
    status: "ativo",
    updatedAt: "2026-09-12T11:00:00-03:00",
    capa: capa("#92400e", "#fbbf24", "Treviso"),
  },
  {
    id: "emp-05",
    nome: "Residencial Padova",
    linhaId: "invest",
    bairro: "Higienópolis",
    cidade: "São José do Rio Preto",
    uf: "SP",
    sobre: "Apartamentos de 2 e 3 quartos com suíte, piscina adulto e infantil, salão de festas e brinquedoteca.",
    etapaAtual: "Acabamento interno",
    previsaoEntrega: "2026-12-15",
    status: "ativo",
    updatedAt: "2026-10-20T16:00:00-03:00",
    capa: capa("#854d0e", "#eab308", "Padova"),
  },
  {
    id: "emp-06",
    nome: "Residencial Nápoles",
    linhaId: "realiza",
    bairro: "Boa Vista",
    cidade: "São José do Rio Preto",
    uf: "SP",
    sobre: "Apartamentos de 2 quartos no programa Minha Casa Minha Vida. Documentação pronta, entrada facilitada.",
    etapaAtual: "Entrega prevista para o próximo mês",
    previsaoEntrega: "2026-12-01",
    status: "ativo",
    updatedAt: "2026-11-04T08:30:00-03:00",
    capa: capa("#991b1b", "#ef4444", "Nápoles"),
  },
  {
    id: "emp-07",
    nome: "Residencial Pádua",
    linhaId: "realiza",
    bairro: "Vila Imperial",
    cidade: "São José do Rio Preto",
    uf: "SP",
    sobre: "Apartamentos acessíveis de 2 quartos, com área de lazer e portaria. Pronto para morar.",
    etapaAtual: "Entrega realizada",
    previsaoEntrega: "2025-10-30",
    status: "ativo",
    updatedAt: "2026-07-15T09:00:00-03:00",
    capa: capa("#7f1d1d", "#f87171", "Pádua"),
  },
  {
    id: "emp-08",
    nome: "SoHo Boa Vista",
    linhaId: "invest",
    bairro: "Parque Industrial",
    cidade: "São José do Rio Preto",
    uf: "SP",
    sobre: "Apartamentos de 3 e 4 quartos com áreas de 90 a 160m², rooftop com piscina e academia. Projeto biofílico.",
    etapaAtual: "Projeto em aprovação",
    previsaoEntrega: null,
    status: "ativo",
    updatedAt: "2026-11-01T12:00:00-03:00",
    capa: capa("#064e3b", "#059669", "SoHo Boa Vista"),
  },
  {
    id: "emp-09",
    nome: "Residencial Cremona",
    linhaId: "invest",
    bairro: "Centro",
    cidade: "São José do Rio Preto",
    uf: "SP",
    sobre: "Apartamentos de 2 quartos com suíte e área de lazer compacta. Boa opção para quem busca praticidade com preço acessível.",
    etapaAtual: "Estrutura concluída",
    previsaoEntrega: "2027-04-30",
    status: "ativo",
    updatedAt: "2026-08-22T10:00:00-03:00",
    capa: capa("#78350f", "#d97706", "Cremona"),
  },
  {
    id: "emp-10",
    nome: "Residencial Vetorasso",
    linhaId: "realiza",
    bairro: "Jardim Urano",
    cidade: "São José do Rio Preto",
    uf: "SP",
    sobre: "Empreendimento antigo, não mais comercializado pela FAJ. Mantido no cadastro para histórico.",
    etapaAtual: "Entrega realizada",
    previsaoEntrega: "2024-04-30",
    status: "inativo",
    updatedAt: "2025-05-10T10:00:00-03:00",
    capa: capa("#0f172a", "#334155", "Vetorasso"),
  },
  {
    id: "emp-11",
    nome: "SoHo JK",
    linhaId: "invest",
    bairro: "Higienópolis",
    cidade: "São José do Rio Preto",
    uf: "SP",
    sobre: "Residencial de alto padrão com apartamentos de 3 suítes e vista para a Avenida Bady Bassitt. Lazer completo em rooftop panorâmico.",
    etapaAtual: "Fundação em andamento",
    previsaoEntrega: "2028-06-30",
    status: "ativo",
    updatedAt: "2026-10-05T10:00:00-03:00",
    capa: capa("#083344", "#0891b2", "SoHo JK"),
  },
  {
    id: "emp-12",
    nome: "Vista9",
    linhaId: "invest",
    bairro: "Redentora",
    cidade: "São José do Rio Preto",
    uf: "SP",
    sobre: "Conceito único de moradia vertical com 9 pavimentos temáticos. 4 suítes, 3 vagas e academia gourmet.",
    etapaAtual: "Projeto em aprovação",
    previsaoEntrega: "2028-12-31",
    status: "ativo",
    updatedAt: "2026-11-01T12:00:00-03:00",
    capa: capa("#1e3a8a", "#3b82f6", "Vista9"),
  },
  {
    id: "emp-13",
    nome: "Residencial Carrara",
    linhaId: "invest",
    bairro: "Jardim Tarraf",
    cidade: "São José do Rio Preto",
    uf: "SP",
    sobre: "Apartamentos de 2 e 3 quartos com acabamento em mármore, varanda gourmet e lazer completo.",
    etapaAtual: "Estrutura em execução",
    previsaoEntrega: "2027-08-31",
    status: "ativo",
    updatedAt: "2026-09-25T11:00:00-03:00",
    capa: capa("#713f12", "#f59e0b", "Carrara"),
  },
  {
    id: "emp-14",
    nome: "Residencial Marsala",
    linhaId: "invest",
    bairro: "Jardim Urano",
    cidade: "São José do Rio Preto",
    uf: "SP",
    sobre: "Apartamentos de 3 quartos com suíte, hall decorado e paisagismo assinado. Vista privilegiada para o Parque Vaca Brava.",
    etapaAtual: "Alvenaria concluída",
    previsaoEntrega: "2027-06-30",
    status: "ativo",
    updatedAt: "2026-10-12T15:00:00-03:00",
    capa: capa("#7c2d12", "#ea580c", "Marsala"),
  },
  {
    id: "emp-15",
    nome: "Loteamento Vilaparecis",
    linhaId: "realiza",
    bairro: "Vila Toninho",
    cidade: "São José do Rio Preto",
    uf: "SP",
    sobre: "Lotes de 250 a 500m² em loteamento fechado com infraestrutura completa, portaria e lazer. Pronto para construir.",
    etapaAtual: "Infraestrutura concluída",
    previsaoEntrega: "2026-10-31",
    status: "ativo",
    updatedAt: "2026-10-30T09:00:00-03:00",
    capa: capa("#450a0a", "#dc2626", "Vilaparecis"),
  },
  {
    id: "emp-16",
    nome: "Residencial Piavon",
    linhaId: "realiza",
    bairro: "Nova Redentora",
    cidade: "São José do Rio Preto",
    uf: "SP",
    sobre: "Apartamentos de 2 quartos no programa Minha Casa Minha Vida com área de lazer e segurança 24h.",
    etapaAtual: "Estrutura em andamento",
    previsaoEntrega: "2027-03-31",
    status: "ativo",
    updatedAt: "2026-11-03T10:00:00-03:00",
    capa: capa("#881337", "#f43f5e", "Piavon"),
  },
];

export function empreendimentoPorId(id) {
  return EMPREENDIMENTOS.find((e) => e.id === id) || null;
}
