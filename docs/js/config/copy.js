/**
 * Copy centralizada. Texto final conforme o PDF
 * "Portal FAJ Corretores — Estrutura e copy das telas".
 *
 * REGRAS:
 * - Texto entre aspas no PDF é literal e NÃO pode ser alterado.
 * - Textos marcados como [FALTA COPY: ...] estão em `docs/PENDENCIAS.md`.
 * - Só a primeira letra maiúscula em títulos e botões.
 */

export const APP = {
  nome: "Portal FAJ Corretores",
  subtituloCurto: "Materiais, comunicados e agenda da FAJ, sempre atualizados, num só lugar.",
};

export const NAV = {
  inicio: "Início",
  produtos: "Produtos",
  agenda: "Agenda",
  comunicados: "Comunicados",
  gestao: "Gestão",
  notificacoes: "Notificações",
  perfil: "Meu perfil",
};

export const LOGIN = {
  subtitulo: "Materiais, comunicados e agenda da FAJ, sempre atualizados, num só lugar.",
  emailLabel: "E-mail",
  emailPlaceholder: "seu@email.com",
  senhaLabel: "Senha",
  entrar: "Entrar",
  esqueciSenha: "Esqueci minha senha",
  rodape: "Ainda não tem acesso? Fale com a equipe comercial FAJ.",
};

export const REDEFINIR_SENHA = {
  titulo: "Redefinir senha",
  texto: "Informe seu e-mail. Vamos enviar um link para você criar uma nova senha.",
  emailLabel: "E-mail",
  enviar: "Enviar link",
  confirmacao: "Pronto. Se este e-mail tiver acesso ao portal, o link chega em alguns minutos. Confira também a caixa de spam.",
  voltar: "Voltar para o login",
};

export const CRIAR_SENHA = {
  titulo: "Crie sua nova senha",
  novaSenha: "Nova senha",
  confirmar: "Confirme a nova senha",
  ajuda: "Use pelo menos 8 caracteres.",
  senhasNaoConferem: "As senhas não conferem.",
  salvar: "Salvar nova senha",
  confirmacao: "Senha alterada. Entre com a nova senha.",
};

export const INICIO = {
  saudacao: (nome) => `Olá, ${nome}. Seja bem-vindo(a) de volta!`,
  saudacaoPrimeiroAcesso: (nome) => `Olá, ${nome}. Seja bem-vindo(a)!`,
  subSaudacao: "Veja o que há de novo para você.",
  blocoProdutos: "Seus produtos",
  verTodos: "Ver todos",
  blocoComunicados: "Comunicados importantes",
  blocoAgenda: "Próximos na agenda",
  verAgenda: "Ver agenda",
  blocoAtualizados: "Atualizados recentemente",
  atualizadoEm: (data) => `Atualizado em ${data}`,
  baixar: "Baixar",
  vazioComunicados: "Nenhum comunicado importante no momento.",
  vazioAgenda: "Nenhum compromisso nos próximos dias.",
  vazioAtualizados: "Nenhum material atualizado recentemente.",
  // Rótulos pequenos em caixa alta nos cards do Bento Grid (CSS aplica uppercase).
  bento: {
    destaque: "Destaque",
    comunicado: "Comunicado",
    proximoAgenda: "Próximo na agenda",
  },
};

export const NOTIFICACOES = {
  titulo: "Notificações",
  marcarTodas: "Marcar todas como lidas",
  marcarTodasConfirmacao: "Tudo marcado como lido.",
  vazio: "Tudo em dia. Nenhuma notificação nova.",
  modelos: {
    novoComunicado: (titulo) => `Novo comunicado: ${titulo}`,
    comunicadoCritico: (titulo) => `Comunicado importante: ${titulo}. Confirme a leitura.`,
    materialAtualizado: (categoria, empreendimento) => `${categoria} do ${empreendimento} foi atualizado.`,
    fotosObra: (mes, empreendimento) => `Fotos de obra de ${mes} do ${empreendimento} já estão disponíveis.`,
    novoCompromisso: (titulo, data) => `Novo na agenda: ${titulo}, ${data}.`,
    conviteTreinamento: (titulo, data) => `Sua imobiliária foi convidada: ${titulo}, ${data}.`,
    lembreteVespera: (titulo, hora) => `Amanhã: ${titulo} às ${hora}.`,
    lembreteDia: (titulo, hora) => `Hoje: ${titulo} às ${hora}.`,
  },
};

export const PRODUTOS = {
  titulo: "Seus produtos",
  subtitulo: (imobiliaria) => `Os empreendimentos que a ${imobiliaria} vende, com os materiais sempre atualizados.`,
  busca: "Buscar empreendimento",
  filtros: { todos: "Todos", invest: "FAJ Invest", level: "FAJ Level", realiza: "FAJ Realiza" },
  // Fora do PDF (filtro por cidade, pedido em 18/12/2026): ver PENDENCIAS.md.
  filtroCidade: { todas: "Todas as cidades", rotulo: (cidade, uf) => `${cidade} - ${uf}` },
  // Rótulos dos tipos como pedidos em 18/12/2026 (fora do PDF).
  filtroTipo: {
    todos: "Todos os tipos",
    casa: "Casas",
    apartamento: "Apartamento",
    loteamento: "Loteamento",
    studio: "Studios",
    sala_comercial: "Salas comerciais",
  },
  filtroSemResultado: "Nenhum empreendimento com esses filtros.",
  verMateriais: "Ver materiais",
  buscaVazia: "Nenhum empreendimento encontrado com esse nome.",
  vazio: "Nenhum empreendimento liberado ainda. Fale com a equipe comercial FAJ.",
};

export const EMPREENDIMENTO = {
  sobre: "Sobre",
  obra: "Obra",
  materiais: "Materiais",
  tituloObra: "Andamento da obra",
  statusObra: {
    titulo: "Status da obra",
    avancoGeral: "Avanço geral",
    // Fora do PDF (pedido em 18/12/2026): ver PENDENCIAS.md.
    andamentoAtual: "Andamento atual:",
    situacoes: { em_obras: "Em obras" },
    etapas: {
      infraestrutura: "Infraestrutura",
      fundacao: "Fundação",
      estrutura: "Estrutura",
      acabamento: "Acabamento",
    },
  },
  previsaoEntrega: "Previsão de entrega",
  atualizadoEm: (data) => `Atualizado em ${data}`,
  baixarFotos: "Baixar fotos",
  categoriaSemArquivo: "Este material ainda não está disponível.",
  baixando: "Baixando...",
  downloadConcluido: "Download concluído.",
  avisoUso: "Use os materiais como estão. Para qualquer ajuste, fale com a equipe comercial FAJ.",
  categorias: {
    book:   { nome: "Book",            descricao: "Apresentação completa do empreendimento." },
    fotos:  { nome: "Fotos de obra",   descricao: "Registros mensais do andamento da obra." },
    tres_d: { nome: "3D",              descricao: "Perspectivas e imagens do projeto." },
    posts:  { nome: "Posts e criativos", descricao: "Peças para redes sociais e anúncios." },
    videos: { nome: "Vídeos",          descricao: "Filmes e vídeos do empreendimento." },
  },
};

export const COMUNICADOS = {
  titulo: "Comunicados",
  subtitulo: "Avisos oficiais da FAJ para a sua imobiliária.",
  filtros: ["Todos", "Comercial", "Obra", "Eventos", "Institucional"],
  soNaoLidos: "Só não lidos",
  vazio: "Nenhum comunicado por aqui. Quando houver novidade, você recebe uma notificação.",
  baixarAnexo: "Baixar anexo",
  liEntendi: "Li e entendi",
  confirmadoEm: (data) => `Leitura confirmada em ${data}.`,
};

export const AGENDA = {
  titulo: "Agenda",
  subtitulo: "Treinamentos, plantões, lançamentos e eventos da sua imobiliária.",
  filtros: ["Todos", "Treinamentos", "Plantões", "Lançamentos", "Eventos", "Prazos"],
  vazio: "Nenhum compromisso agendado.",
  adicionarCalendario: "Adicionar ao meu calendário",
};

export const PERFIL = {
  titulo: "Meu perfil",
  alterarSenha: "Alterar senha",
  contatoBloco: "Precisa de algo? Fale com a equipe comercial FAJ.",
  avisoPrivacidade: "Aviso de privacidade",
  termosUso: "Termos de uso",
  sair: "Sair",
  sairConfirm: {
    titulo: "Sair do portal?",
    mensagem: "Você vai precisar entrar de novo para continuar.",
    confirmar: "Sair",
    cancelar: "Cancelar",
  },
  tema: {
    label: "Aparência",
    opcoes: { light: "Claro", dark: "Escuro", auto: "Automático" },
  },
};

export const SELOS = {
  novo: "Novo",
  atualizado: "Atualizado",
  importante: "Importante",
  convite: "Convite",
  lancamento: "Lançamento",
  pre_lancamento: "Pré-lançamento",
};

export const ERROS = {
  loginInvalido: "E-mail ou senha incorretos. Confira e tente de novo.",
  acessoDesativado: "Seu acesso está desativado. Fale com a equipe comercial FAJ.",
  downloadFalhou: "Não foi possível baixar este arquivo. Tente de novo ou avise a equipe comercial FAJ.",
  semInternet: "Sem conexão. Confira sua internet e tente de novo.",
  bannerOffline: "Você está sem conexão. Algumas ações podem não funcionar.",
  sessaoExpirada: "Sua sessão expirou. Entre de novo para continuar.",
  paginaNaoEncontrada: "Esta página não existe ou foi removida.",
  voltarInicio: "Voltar para o início",
  driveNaoEncontrado: "Não encontramos este arquivo no Drive. Confira o link.",
};

export const AVISO_ATALHO = {
  texto: "Acesse mais rápido: adicione o Portal FAJ Corretores à tela inicial do seu celular.",
  comoAdicionar: "Como adicionar",
  agoraNao: "Agora não",
  passoIOS: "Toque em Compartilhar e depois em Adicionar à Tela de Início.",
  passoAndroid: "Toque no menu do navegador e depois em Adicionar à tela inicial.",
};

export const PRIVACIDADE = {
  titulo: "Antes de começar",
  texto: "Para melhorar o portal, registramos seus acessos, os materiais que você baixa e a leitura dos comunicados. Esses dados são usados apenas pela FAJ para entender como o portal está sendo usado.",
  linkAviso: "Ler o aviso de privacidade",
  entendi: "Entendi",
};

export const GESTAO = {
  menu: {
    empreendimentos: "Empreendimentos",
    materiais: "Materiais",
    comunicados: "Comunicados",
    agenda: "Agenda",
    imobiliarias: "Imobiliárias e corretores",
    equipe: "Equipe e permissões",
    uso: "Uso do portal",
  },
  empreendimentos: {
    novo: "Novo empreendimento",
    campos: {
      nome: "Nome",
      linha: "Linha",
      bairroCidade: "Bairro e cidade",
      imagemCapa: "Imagem de capa",
      sobre: "Sobre",
      obra: "Status da obra",
      situacao: "Situação",
      avancoGeral: "Avanço geral",
      dataObra: "Data de atualização",
      previsao: "Previsão de entrega (opcional)",
      status: "Status",
    },
    opcoesLinha: ["FAJ Invest", "FAJ Level", "FAJ Realiza"],
    opcoesStatus: ["Ativo", "Inativo"],
    ajudaStatus: "Empreendimentos inativos deixam de aparecer para os corretores.",
    salvar: "Salvar empreendimento",
    confirmacao: "Empreendimento salvo.",
  },
  materiais: {
    novo: "Adicionar material",
    campos: {
      empreendimento: "Empreendimento",
      categoria: "Categoria",
      nome: "Nome do material",
      arquivo: "Arquivo no Drive",
      dataAtualizacao: "Data de atualização",
      mesReferencia: "Mês de referência",
    },
    ajudaArquivo: "Cole o link do arquivo ou da pasta no Google Drive. O corretor baixa pelo portal.",
    avisar: "Avisar os corretores sobre esta atualização",
    salvar: "Salvar material",
    confirmacao: "Material salvo.",
    confirmacaoComAviso: "Material salvo. Os corretores receberam uma notificação.",
  },
  comunicados: {
    novo: "Novo comunicado",
    campos: {
      titulo: "Título",
      categoria: "Categoria",
      texto: "Texto",
      anexo: "Anexo do Drive (opcional)",
      importancia: "Importância",
      enviarPara: "Enviar para",
      saiDoArEm: "Sai do ar em",
    },
    opcoesImportancia: ["Normal", "Importante", "Crítico (pede confirmação de leitura)"],
    opcoesEnviar: ["Todas as imobiliárias", "Escolher imobiliárias"],
    publicar: "Publicar comunicado",
    confirmacao: "Comunicado publicado.",
  },
  agenda: {
    novo: "Novo compromisso",
    campos: {
      tipo: "Tipo",
      titulo: "Título",
      data: "Data",
      hora: "Horário",
      local: "Local ou link",
      descricao: "Descrição",
      imobiliariasConvidadas: "Imobiliárias convidadas",
      lembrete: "Lembrete",
    },
    opcoesLembrete: ["1 dia antes", "1 hora antes", "Sem lembrete"],
    salvar: "Salvar compromisso",
    confirmacao: "Compromisso salvo. As imobiliárias convidadas receberam uma notificação.",
    erroImobiliarias: "Escolha pelo menos uma imobiliária para publicar o treinamento.",
  },
  imobiliarias: {
    abas: ["Imobiliárias", "Corretores"],
    novaImobiliaria: "Nova imobiliária",
    novoCorretor: "Novo corretor",
    camposImobiliaria: {
      nome: "Nome",
      gestor: "Gestor comercial responsável",
      linhas: "Linhas liberadas",
      produtos: "Produtos específicos (opcional)",
    },
    ajudaProdutos: "Use quando a imobiliária vende só alguns empreendimentos da linha.",
    camposCorretor: { nome: "Nome", email: "E-mail", imobiliaria: "Imobiliária" },
    enviarConvite: "Enviar convite",
    conviteEnviado: (email) => `Convite enviado para ${email}.`,
    desativarPergunta: (nome) => `Desativar o acesso de ${nome}? A pessoa não vai mais conseguir entrar no portal.`,
    desativarAcesso: "Desativar acesso",
    cancelar: "Cancelar",
    acessoDesativado: "Acesso desativado.",
  },
  equipe: {
    novo: "Novo membro da equipe",
    campos: { nome: "Nome", email: "E-mail", perfilBase: "Perfil-base" },
    perfisBase: ["Administrador geral", "Gestor comercial", "Marketing"],
    opcoesPerm: ["Sem acesso", "Ver", "Editar"],
    ajuda: "O perfil-base preenche as permissões. Ajuste módulo por módulo, se precisar.",
    enviarConvite: "Enviar convite",
    permissoesAtualizadas: "Permissões atualizadas.",
  },
  uso: {
    periodo: ["Últimos 7 dias", "Últimos 30 dias", "Últimos 90 dias"],
    indicadores: {
      corretoresAtivos:   { nome: "Corretores ativos",      descricao: "Entraram no portal no período." },
      nuncaAcessaram:     { nome: "Nunca acessaram",         descricao: "Receberam acesso e ainda não entraram." },
      sem15Dias:          { nome: "Sem acesso há 15 dias",   descricao: "Não entram no portal há mais de 15 dias." },
      maisBaixados:       { nome: "Materiais mais baixados", descricao: "Downloads feitos pelo portal no período." },
      semDownload:        { nome: "Materiais sem download",  descricao: "Nenhum download no período." },
      versaoMaisRecente:  { nome: "Versão mais recente",     descricao: "Corretores que já baixaram a versão atualizada de um material." },
      leituraComunicados: { nome: "Leitura de comunicados",  descricao: "Quem visualizou e quem confirmou a leitura." },
    },
  },
};

export const PLACEHOLDER = {
  tag: "Em construção",
  tituloPrefixo: "Tela",
  texto: (fase) => `Esta tela entra na ${fase} do plano de desenvolvimento.`,
};

/**
 * Textos auxiliares de interface que NÃO estão no PDF — rótulos operacionais
 * (Carregando, Cancelar, "—selecione—", "Nada por aqui") e falhas técnicas
 * genéricas. Propostas iniciais pendentes de revisão pela equipe de produto
 * (ver docs/PENDENCIAS.md seção 1.1).
 */
export const SISTEMA = {
  carregando:              "Carregando...",
  naoFoiPossivelCarregar:  "Não foi possível carregar. Tente de novo em alguns instantes.",
  naoFoiPossivelSalvar:    "Não foi possível salvar. Tente de novo.",
  naoFoiPossivelPublicar:  "Não foi possível publicar. Tente de novo.",
  naoFoiPossivelDesativar: "Não foi possível desativar. Tente de novo.",
  naoFoiPossivelAtualizar: "Não foi possível atualizar. Tente de novo.",
  naoFoiPossivelAbrirDetalhe: "Não foi possível abrir este item. Tente de novo.",
  naoFoiPossivelGerarIcs:  "Não foi possível criar o arquivo de calendário. Tente de novo.",
  campoObrigatorio:        "Este campo é obrigatório.",
  percentualInvalido:      "Use um número de 0 a 100, com até duas casas decimais.",
  cancelar:                "Cancelar",
  editar:                  "Editar",
  desativar:               "Desativar",
  ativar:                  "Ativar",
  reativar:                "Reativar",
  selecioneOpcao:          "Selecione uma opção",
  nenhumItem:              "Nada por aqui ainda.",
  voltarPara: (destino) => `Voltar para ${destino}`,
  nenhumResultado:         "Nenhum resultado encontrado.",
  // Rótulos operacionais em tabelas do painel que o PDF não cobre
  acoes:                   "Ações",
  statusAtivo:             "Ativo",
  statusInativo:           "Inativo",
  statusDesativado:        "Desativado",
};

/** Mapeia `{code}` dos serviços → copy do PDF (ERROS) para exibição ao usuário. */
export function mensagemErro(err, fallback = SISTEMA.naoFoiPossivelCarregar) {
  const code = err?.code;
  if (code === "SEM_INTERNET")      return ERROS.semInternet;
  if (code === "SESSAO_EXPIRADA")   return ERROS.sessaoExpirada;
  if (code === "DOWNLOAD_FALHOU")   return ERROS.downloadFalhou;
  if (code === "DRIVE_NAO_ENCONTRADO") return ERROS.driveNaoEncontrado;
  if (code === "ACESSO_DESATIVADO") return ERROS.acessoDesativado;
  if (code === "LOGIN_INVALIDO")    return ERROS.loginInvalido;
  if (err?.message) return err.message;
  return fallback;
}
