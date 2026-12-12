// Morpho.ux: textos da interface em português e inglês.
// O conteúdo das missões fica em conteudo/ (cada texto é {pt, en}); aqui ficam só os textos fixos da tela.

const UI = {
  pt: {
    carregando: 'Abrindo o estúdio…',
    erroCarga: 'Não foi possível carregar o conteúdo. Confira a conexão e recarregue a página.',
    estudio: 'Estúdio', portfolio: 'Portfólio', biblioteca: 'Biblioteca', sobre: 'Sobre', ajustes: 'Ajustes',
    xp: 'XP', idioma: 'Idioma', principal: 'Principal',
    // abertura
    welKicker: 'Code Fauna · Studio Experiences',
    welSlogan: 'Design interfaces. Test experiences.',
    welTitulo: 'Investigue necessidades. Projete e teste experiências.',
    welTexto: 'O Atelier Iris atende serviços digitais com problemas reais de uso: formulários confusos, mensagens incompreensíveis, fluxos que excluem pessoas. Com a Morpho, você vai investigar, prototipar, testar e justificar cada decisão. Sem precisar programar.',
    welSemConta: 'Sem cadastro: o progresso fica salvo neste navegador.',
    welComecar: 'Começar o primeiro brief', welEstudio: 'Conhecer o estúdio',
    welAviso: 'Protótipo em teste: 4 missões jogáveis dos 12 módulos planejados.',
    welArte: 'A borboleta azul Morpho, de asas abertas, sobre o Atelier Iris visto em corte, com seus seis ambientes: recepção, pesquisa, arquitetura, interface, testes e portfólio.',
    // estúdio
    estudioTitulo: 'O estúdio',
    estudioIntro: 'São 12 módulos em quatro atos, do primeiro olhar à entrega. Você pode começar por qualquer missão disponível: o Morpho.ux é uma experiência à parte das trilhas da Code Fauna e não depende de nenhum outro jogo.',
    continuar: 'Continuar: {m}',
    tudoFeito: 'Você concluiu todas as missões do protótipo. Revise quando quiser e conte o que achou.',
    jogavel: 'Jogável', planejado: 'Em construção', concluida: 'Concluída',
    modulo: 'Módulo', competencia: 'Competência', missaoPlan: 'Missão planejada', criterio: 'Evidência de domínio',
    abrirMissao: 'Abrir missão', minutos: '{n} min', fechar: 'Fechar',
    emConstrucaoTx: 'Este módulo ainda não tem missão jogável. O planejamento dele está abaixo.',
    nivel: 'Nível {n} de 3',
    niveis: ['Não iniciado', 'Inicial', 'Adequado', 'Transferível'],
    niveisTx: ['', 'Concluiu com demonstração. Refaça a transferência para confirmar.', 'Resolveu as etapas sem demonstração completa.', 'Levou a ideia para um caso novo e registrou a decisão com seus limites.'],
    modos: { learn: 'Learn', studio: 'Studio', critique: 'Critique', lab: 'Lab', portfolio: 'Portfolio' },
    modosTx: { learn: 'Microlição', studio: 'Desafio de criação', critique: 'Diagnóstico', lab: 'Teste com dados simulados', portfolio: 'Registro de decisão' },
    // missão
    voltarEstudio: 'Voltar ao estúdio', pergunta: 'Pergunta do brief', etapa: 'Etapa {a} de {b}',
    transferencia: 'Transferência', registro: 'Registro de ações', registroVazio: 'As ações aparecem aqui.',
    pistasVazio: 'As pistas aparecem durante as etapas.',
    pistas: 'Pistas', pista1: 'Pergunta orientadora', pista2: 'Exemplo parcial', pista3: 'Demonstração completa',
    verPista: 'Ver pista {n}', pistaAviso: 'A demonstração completa resolve a etapa por você. Ela não conta como domínio: a transferência confirma a aprendizagem depois.',
    usarDemo: 'Mostrar a demonstração', cancelar: 'Cancelar',
    continuarBtn: 'Continuar', verificar: 'Verificar',
    retomar: 'Continuar de onde parei', recomecar: 'Recomeçar a missão', retomarNota: 'Seu progresso fica salvo neste navegador a cada etapa. Pode parar quando quiser.',
    retomarOnde: 'Que bom te ver de volta! Você parou em "{x}", etapa {a} de {b}.', retomarOndeSimples: 'Que bom te ver de volta! Você parou em "{x}".',
    certo: 'Isso!', quase: 'Quase.', aindaNao: 'Ainda não.', proximaEtapa: 'Próxima etapa',
    comecarTransf: 'Começar a transferência', irPortfolio: 'Ir para o portfólio',
    escolhaUma: 'Escolha uma opção.',
    // portfólio na missão
    portfolioMissao: 'Portfólio', portfolioIntro: 'Registre a decisão do projeto. Ela fica salva e pode ser revisitada.',
    seusPalpites: 'O que você esperava', limites: 'Limites desta decisão', suasNotas: 'Suas anotações (opcional)',
    notasPh: 'Uma ideia, uma dúvida, algo que você quer testar depois…', concluirMissao: 'Concluir missão',
    // resultado
    resultado: 'Missão concluída', aprendido: 'Conceitos', erroRelevante: 'O erro que mais ensinou', semErro: 'Nenhum erro registrado. Que tal explicar seu raciocínio para alguém?',
    revisao: 'Proposta de revisão', revisaoDemo: 'Você usou a demonstração completa. Refaça a transferência sem ela para confirmar o domínio.',
    revisaoOk: 'Volte daqui a alguns dias e refaça a transferência: lembrar depois de um tempo é o que fixa.',
    refazerTransf: 'Refazer a transferência', proxima: 'Próxima missão: {m}', xpGanho: '+{n} XP',
    xpNota: 'XP celebra atividade, não certifica domínio.',
    // portfólio geral
    portfolioTitulo: 'Portfólio', portfolioGeralIntro: 'Seus projetos: pergunta do brief, palpites, decisões e limites. Fica só neste navegador.',
    portfolioVazio: 'O portfólio se enche conforme você conclui missões.', exportar: 'Baixar o portfólio (.md)',
    decisao: 'Decisão', semNotas: 'Sem anotações.',
    // biblioteca
    bibTitulo: 'Biblioteca de conceitos', bibIntro: 'Todos os conceitos do protótipo, com definição e exemplo. Consulte quando quiser.', buscar: 'Buscar conceito', exemplo: 'Exemplo', nenhum: 'Nenhum conceito encontrado.',
    // ajustes
    ajTitulo: 'Ajustes', ajTexto: 'Tamanho do texto', normal: 'Normal', maior: 'Maior', grande: 'Grande',
    ajContraste: 'Alto contraste', ajMovimento: 'Reduzir movimento', ajSom: 'Efeitos sonoros',
    ligado: 'Ligado', desligado: 'Desligado',
    ajApagar: 'Apagar todo o progresso', ajApagarQ: 'Tem certeza? Toque de novo para apagar.', ajApagado: 'Progresso apagado.',
    ajSalvo: 'Tudo fica salvo neste navegador. Nada é enviado para servidor nenhum.',
    // sobre
    sobreTitulo: 'Sobre o Morpho.ux',
    sobre1: 'O Morpho.ux é uma experiência gratuita e open source da Code Fauna sobre a dimensão humana da tecnologia: entender problemas, organizar informações, construir interfaces e avaliar se as pessoas conseguem realizar suas tarefas. Não exige código.',
    sobre2: 'Faz parte das Code Fauna Studio Experiences: uma experiência à parte das trilhas principais, com entrada direta, progressão própria e conclusão independente. Você pode jogar antes, durante ou depois dos outros jogos.',
    sobre3: 'Esta é a versão de protótipo: quatro missões jogáveis, para testar se a proposta ensina antes de construir os 12 módulos. Personagens, participantes e dados dos testes são fictícios e simulados. As opiniões da equipe do Atelier não substituem testes com usuários reais.',
    sobre4: 'Privacidade: não há conta, cookies de rastreamento nem métricas. O progresso fica no armazenamento local do seu navegador e pode ser apagado nos ajustes. O jogo não é uma certificação profissional; as referências (Double Diamond, heurísticas de Nielsen, WCAG 2.2) fundamentam o currículo, sem associação ou endosso.',
    codigo: 'Código no GitHub', colecao: 'Conheça a Code Fauna', personagens: 'Personagens',
    // telas e tabelas
    simulado: 'Dados simulados', tela: 'Tela {x}', relatos: 'Relatos dos participantes', relatosDe: 'Tela {x}',
  },
  en: {
    carregando: 'Opening the studio…',
    erroCarga: 'Could not load the content. Check your connection and reload the page.',
    estudio: 'Studio', portfolio: 'Portfolio', biblioteca: 'Library', sobre: 'About', ajustes: 'Settings',
    xp: 'XP', idioma: 'Language', principal: 'Main',
    welKicker: 'Code Fauna · Studio Experiences',
    welSlogan: 'Design interfaces. Test experiences.',
    welTitulo: 'Investigate needs. Design and test experiences.',
    welTexto: 'Atelier Iris serves digital services with real usability problems: confusing forms, baffling messages, flows that shut people out. With Morpho, you will investigate, prototype, test and justify every decision. No coding required.',
    welSemConta: 'No sign-up: your progress is saved in this browser.',
    welComecar: 'Start the first brief', welEstudio: 'Explore the studio',
    welAviso: 'Prototype under test: 4 playable missions out of 12 planned modules.',
    welArte: 'Morpho the blue butterfly, wings open, over a cutaway view of Atelier Iris and its six rooms: reception, research, architecture, interface, testing and portfolio.',
    estudioTitulo: 'The studio',
    estudioIntro: 'There are 12 modules across four acts, from first look to delivery. You can start with any available mission: Morpho.ux is an experience apart from the Code Fauna tracks and doesn\'t depend on any other game.',
    continuar: 'Continue: {m}',
    tudoFeito: 'You have completed every prototype mission. Review whenever you like and tell us what you think.',
    jogavel: 'Playable', planejado: 'Under construction', concluida: 'Completed',
    modulo: 'Module', competencia: 'Competence', missaoPlan: 'Planned mission', criterio: 'Evidence of mastery',
    abrirMissao: 'Open mission', minutos: '{n} min', fechar: 'Close',
    emConstrucaoTx: 'This module has no playable mission yet. Its plan is below.',
    nivel: 'Level {n} of 3',
    niveis: ['Not started', 'Initial', 'Adequate', 'Transferable'],
    niveisTx: ['', 'Completed with a demonstration. Redo the transfer to confirm.', 'Solved the steps without a full demonstration.', 'Took the idea into a new case and recorded the decision with its limits.'],
    modos: { learn: 'Learn', studio: 'Studio', critique: 'Critique', lab: 'Lab', portfolio: 'Portfolio' },
    modosTx: { learn: 'Micro-lesson', studio: 'Design challenge', critique: 'Diagnosis', lab: 'Test with simulated data', portfolio: 'Decision record' },
    voltarEstudio: 'Back to the studio', pergunta: 'Brief question', etapa: 'Step {a} of {b}',
    transferencia: 'Transfer', registro: 'Action log', registroVazio: 'Actions show up here.',
    pistasVazio: 'Hints show up during the steps.',
    pistas: 'Hints', pista1: 'Guiding question', pista2: 'Partial example', pista3: 'Full demonstration',
    verPista: 'Show hint {n}', pistaAviso: 'The full demonstration solves the step for you. It doesn\'t count as mastery: the transfer confirms the learning later.',
    usarDemo: 'Show the demonstration', cancelar: 'Cancel',
    continuarBtn: 'Continue', verificar: 'Check',
    retomar: 'Continue where I left off', recomecar: 'Restart the mission', retomarNota: 'Your progress is saved in this browser after every step. Stop whenever you like.',
    retomarOnde: 'Good to see you again! You stopped at "{x}", step {a} of {b}.', retomarOndeSimples: 'Good to see you again! You stopped at "{x}".',
    certo: 'Yes!', quase: 'Almost.', aindaNao: 'Not yet.', proximaEtapa: 'Next step',
    comecarTransf: 'Start the transfer', irPortfolio: 'Go to the portfolio',
    escolhaUma: 'Pick an option.',
    portfolioMissao: 'Portfolio', portfolioIntro: 'Record the project decision. It is saved and can be revisited.',
    seusPalpites: 'What you expected', limites: 'Limits of this decision', suasNotas: 'Your notes (optional)',
    notasPh: 'An idea, a doubt, something you want to test later…', concluirMissao: 'Complete mission',
    resultado: 'Mission complete', aprendido: 'Concepts', erroRelevante: 'The mistake that taught the most', semErro: 'No mistakes logged. How about explaining your reasoning to someone?',
    revisao: 'Suggested review', revisaoDemo: 'You used the full demonstration. Redo the transfer without it to confirm mastery.',
    revisaoOk: 'Come back in a few days and redo the transfer: remembering after a while is what makes it stick.',
    refazerTransf: 'Redo the transfer', proxima: 'Next mission: {m}', xpGanho: '+{n} XP',
    xpNota: 'XP celebrates activity; it doesn\'t certify mastery.',
    portfolioTitulo: 'Portfolio', portfolioGeralIntro: 'Your projects: brief question, guesses, decisions and limits. It stays in this browser only.',
    portfolioVazio: 'The portfolio fills up as you complete missions.', exportar: 'Download the portfolio (.md)',
    decisao: 'Decision', semNotas: 'No notes.',
    bibTitulo: 'Concept library', bibIntro: 'Every concept in the prototype, with a definition and an example. Look things up any time.', buscar: 'Search concepts', exemplo: 'Example', nenhum: 'No concept found.',
    ajTitulo: 'Settings', ajTexto: 'Text size', normal: 'Normal', maior: 'Larger', grande: 'Large',
    ajContraste: 'High contrast', ajMovimento: 'Reduce motion', ajSom: 'Sound effects',
    ligado: 'On', desligado: 'Off',
    ajApagar: 'Erase all progress', ajApagarQ: 'Are you sure? Tap again to erase.', ajApagado: 'Progress erased.',
    ajSalvo: 'Everything is saved in this browser. Nothing is sent to any server.',
    sobreTitulo: 'About Morpho.ux',
    sobre1: 'Morpho.ux is a free, open-source Code Fauna experience about the human side of technology: understanding problems, organising information, building interfaces and evaluating whether people can complete their tasks. No code required.',
    sobre2: 'It is part of Code Fauna Studio Experiences: an experience apart from the main tracks, with direct entry, its own progression and independent completion. You can play it before, during or after the other games.',
    sobre3: 'This is the prototype: four playable missions, to test whether the approach teaches before building all 12 modules. Characters, participants and test data are fictional and simulated. The Atelier team\'s opinions don\'t replace testing with real users.',
    sobre4: 'Privacy: there are no accounts, tracking cookies or analytics. Progress lives in your browser\'s local storage and can be erased in Settings. The game is not a professional certification; the references (Double Diamond, Nielsen\'s heuristics, WCAG 2.2) ground the curriculum, without affiliation or endorsement.',
    codigo: 'Code on GitHub', colecao: 'Discover Code Fauna', personagens: 'Characters',
    simulado: 'Simulated data', tela: 'Screen {x}', relatos: 'Participant accounts', relatosDe: 'Screen {x}',
  },
};

let lang = 'pt';
export function getLang() { return lang; }
// texto curto dentro do código das missões: L('pt', 'en')
export function L(pt, en) { return lang === 'en' ? en : pt; }
export function setLang(l) {
  lang = l === 'en' ? 'en' : 'pt';
  document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
}
// texto de conteúdo: {pt, en}
export function tx(o) {
  if (o == null) return '';
  if (typeof o === 'string') return o;
  return o[lang] ?? o.pt ?? '';
}
// texto da interface, com {variáveis}
export function t(chave, vars = {}) {
  let s = UI[lang][chave] ?? UI.pt[chave] ?? chave;
  if (typeof s !== 'string') return s;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}
export function num(x, casas = 2) {
  return Number(x).toLocaleString(lang === 'en' ? 'en' : 'pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
}
export function langInicial() {
  const n = (navigator.language || 'pt').toLowerCase();
  return n.startsWith('pt') ? 'pt' : 'en';
}
