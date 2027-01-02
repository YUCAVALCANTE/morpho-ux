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
    welSemConta: 'A primeira missão é livre, sem conta. Para continuar, entre com a sua, grátis: o que você fez vai junto.',
    welComecar: 'Começar o primeiro brief', welEstudio: 'Conhecer o estúdio',
    welAviso: 'Versão 1.0: os 12 módulos jogáveis, mais o projeto final.',
    welArte: 'A borboleta azul Morpho, de asas abertas, sobre o Atelier Iris visto em corte, com seus seis ambientes: recepção, pesquisa, arquitetura, interface, testes e portfólio.',
    // estúdio
    estudioTitulo: 'Atelier Iris',
    estudioIntro: 'Seis salas, doze módulos, do primeiro olhar à entrega. Cada sala tem as suas estações: entre em qualquer uma que esteja aberta. O Morpho.ux é uma experiência à parte das trilhas da Code Fauna e não depende de nenhum outro jogo.',
    salasTitulo: 'As salas do atelier', salasIntro: 'Escolha uma sala do prédio para entrar e ver as missões dela.', mesaTitulo: 'Sua mesa', swatchTx: '{a} de {b} missões concluídas',
    continuar: 'Continuar: {m}',
    tudoFeito: 'Você concluiu todas as missões do Atelier. Revise quando quiser, faça o seu projeto final e conte o que achou.',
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
    bibTitulo: 'Biblioteca de conceitos', bibIntro: 'Todos os conceitos do curso, com definição e exemplo. Consulte quando quiser.', buscar: 'Buscar conceito', exemplo: 'Exemplo', nenhum: 'Nenhum conceito encontrado.',
    // ajustes
    ajTitulo: 'Ajustes', ajTexto: 'Tamanho do texto', normal: 'Normal', maior: 'Maior', grande: 'Grande',
    ajContraste: 'Alto contraste', ajMovimento: 'Reduzir movimento', ajSom: 'Efeitos sonoros',
    ligado: 'Ligado', desligado: 'Desligado',
    ajApagar: 'Apagar todo o progresso', ajApagarQ: 'Tem certeza? Toque de novo para apagar.', ajApagado: 'Progresso apagado.',
    ajSalvo: 'Seu progresso fica salvo neste navegador. Sem conta, ele não vai para servidor nenhum.',
    // sobre
    sobreTitulo: 'Sobre o Morpho.ux',
    sobre1: 'O Morpho.ux é uma experiência gratuita e open source da Code Fauna sobre a dimensão humana da tecnologia: entender problemas, organizar informações, construir interfaces e avaliar se as pessoas conseguem realizar suas tarefas. Não exige código.',
    sobre2: 'Faz parte das Code Fauna Studio Experiences: uma experiência à parte das trilhas principais, com entrada direta, progressão própria e conclusão independente. Você pode jogar antes, durante ou depois dos outros jogos.',
    sobre3: 'Esta é a versão 1.0: os 12 módulos do GDD jogáveis, cada um com uma missão, e o projeto final "Serviço para todos", com rubrica. Personagens, participantes e dados dos testes são fictícios e simulados. As opiniões da equipe do Atelier não substituem testes com usuários reais.',
    sobre4: 'Privacidade: não há cookies de rastreamento nem métricas. Sem conta, o progresso fica só no seu navegador e pode ser apagado nos ajustes. A primeira missão não pede conta; para continuar, é preciso entrar (a conta é a mesma da Code Fauna). A conta guarda nome, e-mail, foto do perfil, progresso e certificados, e você pode baixar seus dados ou apagar a conta quando quiser. O jogo não é uma certificação profissional; as referências (Double Diamond, heurísticas de Nielsen, WCAG 2.2) fundamentam o currículo, sem associação ou endosso.',
    codigo: 'Código no GitHub', colecao: 'Conheça a Code Fauna', voltarCF: 'Voltar para a Code Fauna', personagens: 'Personagens',
    // telas e tabelas
    // conta opcional (mesma da Code Fauna)
    entrar: 'Entrar', entrarTitulo: 'Entrar na Code Fauna', contaTitulo: 'Sua conta', contaDe: 'Conta de {n}',
    entrarTx: 'A primeira missão é livre. Para continuar, entre com a sua conta: é grátis, e o que você já fez neste aparelho vai junto. O progresso fica salvo na nuvem, você continua em outro aparelho e pode emitir o certificado com código de validação. É a mesma conta dos outros jogos da Code Fauna.',
    pedeTitulo: 'Entre para continuar', mesmaConta: 'Entre sempre com a mesma conta. Com outro e-mail, o jogo abre uma conta separada, sem o seu progresso.',
    entrarPriv: 'Guardamos o seu nome, e-mail, foto do perfil e progresso, só para salvar o seu jogo. Não mandamos e-mails. Dá para baixar ou apagar tudo quando quiser.',
    carregandoConta: 'Carregando…', conectadoComo: 'Conectado como', contaSincronizada: 'Progresso salvo na nuvem.', contaErro: 'Não foi possível falar com a nuvem agora. Seu progresso continua salvo neste navegador.',
    sair: 'Sair', saiu: 'Você saiu da conta.', baixarDados: 'Baixar meus dados',
    apagarConta: 'Apagar minha conta', apagarContaQ: 'Tem certeza? Toque de novo para apagar.', apagarContaTx: 'Isto apaga a sua conta da Code Fauna, o progresso salvo em todos os jogos e os certificados emitidos. Não dá para desfazer.', contaApagada: 'Conta apagada.',
    // certificado
    certificado: 'Certificado', meuCertificado: 'Meu certificado',
    certTitulo: 'Certificado com código de validação',
    certIntro: 'Conclua as missões do Morpho.ux e emita um certificado com código único e QR code. Qualquer pessoa confere a autenticidade em yucavalcante.com/code-fauna/validar/.',
    certProgresso: '{a} de {b} missões concluídas',
    certFaltam: 'Falta concluir: {x}.', certContinuar: 'Continuar as missões',
    certEntrarTx: 'Você concluiu tudo. Entre com a sua conta Code Fauna para emitir o certificado com código de validação.',
    certNome: 'Nome no certificado', certNomeAjuda: 'Como você quer que o seu nome apareça, de 2 a 80 caracteres. Depois, dá para corrigir até 2 vezes, nos 7 dias depois da emissão.',
    certEmitir: 'Emitir certificado', certEmitindo: 'Emitindo…',
    certErroNome: 'O nome precisa ter de 2 a 80 caracteres.',
    certErroIncompleto: 'A sua conta ainda não tem todas as missões salvas ({a} de {b}). Confira a conexão e tente de novo em instantes.',
    certErroRede: 'Não deu para emitir agora. Tente de novo em instantes.',
    certPronto: 'Certificado emitido. O código é sempre o mesmo para a sua conta.',
    certDe: 'Certificado de conclusão', certCertificamos: 'Certificamos que', certConcluiu: 'concluiu as missões de',
    certEm: 'Emitido em {d}', certCarga: 'Carga horária: {n} horas', certCarga1: 'Carga horária: 1 hora', certCodigo: 'Código de validação',
    certConfira: 'Confira a autenticidade em yucavalcante.com/code-fauna/validar/',
    certImprimir: 'Imprimir ou salvar em PDF', certAbrirValidador: 'Abrir no validador', certCorrigirNome: 'Corrigir o nome',
    certLimite: 'O certificado comprova que a conta concluiu as missões do Morpho.ux. Não é uma certificação profissional.',
    certAviso: 'Só o certificado emitido pela conta tem código e pode ser validado.',
    certCardTx: 'Concluiu as missões? Emita o certificado com código de validação.',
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
    welSemConta: 'The first mission is open, no account needed. To continue, sign in for free: what you have done comes along.',
    welComecar: 'Start the first brief', welEstudio: 'Explore the studio',
    welAviso: 'Version 1.0: all 12 modules playable, plus the final project.',
    welArte: 'Morpho the blue butterfly, wings open, over a cutaway view of Atelier Iris and its six rooms: reception, research, architecture, interface, testing and portfolio.',
    estudioTitulo: 'Atelier Iris',
    estudioIntro: 'Six rooms, twelve modules, from first look to delivery. Each room has its workstations: walk into any one that is open. Morpho.ux is an experience apart from the Code Fauna tracks and doesn\'t depend on any other game.',
    salasTitulo: 'The atelier rooms', salasIntro: 'Pick a room in the building to step inside and see its missions.', mesaTitulo: 'Your desk', swatchTx: '{a} of {b} missions completed',
    continuar: 'Continue: {m}',
    tudoFeito: 'You have completed every Atelier mission. Review whenever you like, do your final project and tell us what you think.',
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
    bibTitulo: 'Concept library', bibIntro: 'Every concept in the course, with a definition and an example. Look things up any time.', buscar: 'Search concepts', exemplo: 'Example', nenhum: 'No concept found.',
    ajTitulo: 'Settings', ajTexto: 'Text size', normal: 'Normal', maior: 'Larger', grande: 'Large',
    ajContraste: 'High contrast', ajMovimento: 'Reduce motion', ajSom: 'Sound effects',
    ligado: 'On', desligado: 'Off',
    ajApagar: 'Erase all progress', ajApagarQ: 'Are you sure? Tap again to erase.', ajApagado: 'Progress erased.',
    ajSalvo: 'Your progress is saved in this browser. Without an account, it isn\'t sent to any server.',
    sobreTitulo: 'About Morpho.ux',
    sobre1: 'Morpho.ux is a free, open-source Code Fauna experience about the human side of technology: understanding problems, organising information, building interfaces and evaluating whether people can complete their tasks. No code required.',
    sobre2: 'It is part of Code Fauna Studio Experiences: an experience apart from the main tracks, with direct entry, its own progression and independent completion. You can play it before, during or after the other games.',
    sobre3: 'This is version 1.0: all 12 GDD modules playable, each with a mission, plus the final project "A service for everyone", with a rubric. Characters, participants and test data are fictional and simulated. The Atelier team\'s opinions don\'t replace testing with real users.',
    sobre4: 'Privacy: there are no tracking cookies or analytics. Without an account, progress lives only in your browser and can be erased in Settings. The first mission needs no account; to continue, you sign in (it is the same Code Fauna account). The account keeps your name, email, profile picture, progress and certificates, and you can download your data or delete it at any time. The game is not a professional certification; the references (Double Diamond, Nielsen\'s heuristics, WCAG 2.2) ground the curriculum, without affiliation or endorsement.',
    codigo: 'Code on GitHub', colecao: 'Discover Code Fauna', voltarCF: 'Back to Code Fauna', personagens: 'Characters',
    entrar: 'Sign in', entrarTitulo: 'Sign in to Code Fauna', contaTitulo: 'Your account', contaDe: '{n}\'s account',
    entrarTx: 'The first mission is open to everyone. To go on, sign in with your account: it is free, and what you have already done on this device comes with you. Your progress is saved in the cloud, you can continue on another device and issue the certificate with a verification code. It is the same account as the other Code Fauna games.',
    pedeTitulo: 'Sign in to continue', mesmaConta: 'Always sign in with the same account. With another email, the game opens a separate account, without your progress.',
    entrarPriv: 'We store your name, email, profile picture and progress, only to save your game. We do not send emails. You can download or delete everything whenever you like.',
    carregandoConta: 'Loading…', conectadoComo: 'Signed in as', contaSincronizada: 'Progress saved in the cloud.', contaErro: 'Couldn\'t reach the cloud right now. Your progress is still saved in this browser.',
    sair: 'Sign out', saiu: 'You signed out.', baixarDados: 'Download my data',
    apagarConta: 'Delete my account', apagarContaQ: 'Are you sure? Tap again to delete.', apagarContaTx: 'This deletes your Code Fauna account, the progress saved in every game and any certificates issued. It can\'t be undone.', contaApagada: 'Account deleted.',
    certificado: 'Certificate', meuCertificado: 'My certificate',
    certTitulo: 'Certificate with a verification code',
    certIntro: 'Complete the Morpho.ux missions and issue a certificate with a unique code and a QR code. Anyone can check it at yucavalcante.com/code-fauna/validar/.',
    certProgresso: '{a} of {b} missions completed',
    certFaltam: 'Still to complete: {x}.', certContinuar: 'Continue the missions',
    certEntrarTx: 'You\'ve completed everything. Sign in with your Code Fauna account to issue the certificate with a verification code.',
    certNome: 'Name on the certificate', certNomeAjuda: 'How you want your name to appear, 2 to 80 characters. You can fix it later, up to 2 times, within 7 days of issue.',
    certEmitir: 'Issue certificate', certEmitindo: 'Issuing…',
    certErroNome: 'The name must have 2 to 80 characters.',
    certErroIncompleto: 'Your account doesn\'t have all missions saved yet ({a} of {b}). Check your connection and try again in a moment.',
    certErroRede: 'Couldn\'t issue it right now. Try again in a moment.',
    certPronto: 'Certificate issued. The code is always the same for your account.',
    certDe: 'Certificate of completion', certCertificamos: 'This certifies that', certConcluiu: 'has completed the missions of',
    certEm: 'Issued on {d}', certCarga: 'Workload: {n} hours', certCarga1: 'Workload: 1 hour', certCodigo: 'Verification code',
    certConfira: 'Verify at yucavalcante.com/code-fauna/validar/',
    certImprimir: 'Print or save as PDF', certAbrirValidador: 'Open in the validator', certCorrigirNome: 'Fix the name',
    certLimite: 'The certificate shows that the account completed the Morpho.ux missions. It is not a professional certification.',
    certAviso: 'Only the certificate issued through the account has a code and can be verified.',
    certCardTx: 'Finished the missions? Issue your certificate with a verification code.',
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
