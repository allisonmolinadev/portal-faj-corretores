/** Categorias iniciais de material (o painel pode criar outras depois). */

export const CATEGORIAS = [
  { id: "book",   nome: "Book",              descricao: "Apresentação completa do empreendimento.", ordem: 1, exigeMes: false },
  { id: "fotos",  nome: "Fotos de obra",     descricao: "Registros mensais do andamento da obra.",  ordem: 2, exigeMes: true },
  { id: "tres_d", nome: "3D",                 descricao: "Perspectivas e imagens do projeto.",       ordem: 3, exigeMes: false },
  { id: "posts",  nome: "Posts e criativos", descricao: "Peças para redes sociais e anúncios.",      ordem: 4, exigeMes: false },
  { id: "videos", nome: "Vídeos",             descricao: "Filmes e vídeos do empreendimento.",       ordem: 5, exigeMes: false },
];

export function categoriaPorId(id) {
  return CATEGORIAS.find((c) => c.id === id) || null;
}
