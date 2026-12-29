// Morpho.ux: maquetes das interfaces analisadas nas missões (as telas "dentro" do jogo).
// São desenhadas em HTML para poderem ser lidas, marcadas por teclado e alteradas ao vivo.
// Cada maquete tem uma descrição textual, para quem usa leitor de tela comparar as telas também.
import { L } from './i18n.js';
import { h, s } from './ui.js';

// Ícones das maquetes (de propósito, sem nome na tela A)
const ICONES = {
  documento: 'M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6 M10 17h6',
  carteira: 'M3 7h18v12H3z M3 11h18 M7 15h4',
  casa: 'M3 11l9-7 9 7 M5 10v10h14V10 M10 20v-5h4v5',
  pessoa: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c1-4 4-6 8-6s7 2 8 6',
  seta: 'M5 12h14 M13 6l6 6-6 6',
  menu: 'M4 6h16 M4 12h16 M4 18h16',
  lupa: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3',
  baixar: 'M12 3v12 M7 10l5 5 5-5 M5 21h14',
  filtro: 'M3 5h18l-7 8v6l-4 2v-8z',
};
function icone(nome, tam = 22) {
  return s('svg', { viewBox: '0 0 24 24', width: tam, height: tam, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, s('path', { d: ICONES[nome] }));
}

// Uma parte marcável da maquete. No modo de marcação vira um botão alternável.
function fabricaZonas({ marcar, marcadas, aoAlternar, nomes }) {
  return (id, ...conteudo) => {
    if (!marcar) return h('div', { class: 'zona', 'data-zona': id }, ...conteudo);
    const b = h('button', { type: 'button', class: 'zona marcavel', 'data-zona': id, 'aria-pressed': String(marcadas.has(id)),
      onclick: () => { aoAlternar(id); b.setAttribute('aria-pressed', String(marcadas.has(id))); } },
      h('span', { class: 'sr' }, nomes[id] || id),
      h('span', { class: 'zona-in', 'aria-hidden': 'true' }, ...conteudo),
      h('span', { class: 'zona-selo', 'aria-hidden': 'true' }, '!'));
    return b;
  };
}

function moldura(rotulo, descricao, ...conteudo) {
  return h('figure', { class: 'maquete' },
    h('figcaption', { class: 'maquete-rotulo' }, rotulo),
    h('div', { class: 'celular' }, h('div', { class: 'celular-tela' }, ...conteudo)),
    h('details', { class: 'maquete-desc' }, h('summary', {}, L('Descrição em texto', 'Text description')), h('ul', {}, descricao.map(d => h('li', {}, d)))));
}

function agendaA(op = {}) {
  const z = fabricaZonas(op);
  return moldura(L('Tela A', 'Screen A'), [
    L('Topo com logotipo e o nome Casa do Cidadão.', 'Header with logo and the name Citizen\'s House.'),
    L('Faixa em degradê roxo e rosa com o texto "Agende já ✨".', 'Purple-to-pink gradient banner reading "Book now ✨".'),
    L('Quatro serviços representados só por ícones, sem nome: documento, carteira, casa e pessoa.', 'Four services shown only as icons, with no names: document, wallet, house and person.'),
    L('Horários de sábado: 08:00 e 10:00 livres em verde muito claro; 09:00 e 11:00 ocupados em cinza muito claro. Não há texto dizendo qual é qual.', 'Saturday times: 08:00 and 10:00 free in very pale green; 09:00 and 11:00 taken in very pale grey. No text says which is which.'),
    L('Dois campos com a dica dentro ("Nome", "Telefone"), que some ao digitar.', 'Two fields with the hint inside ("Name", "Phone"), which disappears when typing.'),
    L('Botão em degradê com o texto "Ir →".', 'Gradient button reading "Go →".'),
    L('Mensagem pequena em vermelho: "Erro 0x32: dados inválidos".', 'Small red message: "Error 0x32: invalid data".'),
  ],
    h('div', { class: 'ag-a' },
      z('marca', h('div', { class: 'ag-a-topo' }, h('span', { class: 'ag-a-logo' }, 'CC'), h('span', {}, L('Casa do Cidadão', 'Citizen\'s House')))),
      z('faixa', h('div', { class: 'ag-a-faixa' }, h('strong', {}, L('Agende já ✨', 'Book now ✨')), h('span', {}, L('Rápido, fácil, digital.', 'Fast, easy, digital.')))),
      z('servicos', h('div', { class: 'ag-a-servicos' }, ['documento', 'carteira', 'casa', 'pessoa'].map((n, i) => h('span', { class: `ag-a-ic${i === 0 ? ' sel' : ''}` }, icone(n))))),
      z('horarios', h('div', { class: 'ag-a-horas' },
        h('span', { class: 'ag-a-mini' }, L('sáb 14/12', 'Sat 14 Dec')),
        h('div', { class: 'ag-a-grade' }, [['08:00', 1], ['09:00', 0], ['10:00', 1], ['11:00', 0]].map(([hora, livre]) => h('span', { class: livre ? 'livre' : 'ocupado' }, hora))))),
      z('campos', h('div', { class: 'ag-a-campos' }, h('span', { class: 'ag-a-campo' }, L('Nome', 'Name')), h('span', { class: 'ag-a-campo' }, L('Telefone', 'Phone')))),
      z('botao', h('span', { class: 'ag-a-botao' }, L('Ir', 'Go'), icone('seta', 16))),
      z('erro', h('p', { class: 'ag-a-erro' }, L('Erro 0x32: dados inválidos', 'Error 0x32: invalid data')))));
}

function agendaB() {
  const servico = (ic, nome, sel) => h('li', { class: sel ? 'sel' : '' }, h('span', { class: 'ag-b-radio' }), icone(ic, 18), h('span', {}, nome));
  const hora = (hh, livre) => h('li', { class: livre ? 'livre' : 'esgotado' }, h('span', { class: 'ag-b-h' }, hh), h('span', { class: 'ag-b-st' }, livre ? L('Disponível', 'Available') : L('Esgotado', 'Fully booked')));
  return moldura(L('Tela B', 'Screen B'), [
    L('Topo com o nome Casa do Cidadão e o título "Agendar atendimento".', 'Header with the name Citizen\'s House and the title "Book an appointment".'),
    L('Passo 1, "Escolha o serviço": lista com ícone e nome de cada serviço (Segunda via do RG selecionada, Carteira de trabalho, Comprovante de residência, Outros documentos).', 'Step 1, "Choose the service": list with an icon and a name for each service (Replacement ID card selected, Work card, Proof of address, Other documents).'),
    L('Passo 2, "Escolha o horário, sábado 14/12": 08:00 Disponível, 09:00 Esgotado, 10:00 Disponível, 11:00 Esgotado, escritos por extenso.', 'Step 2, "Choose a time, Saturday 14 Dec": 08:00 Available, 09:00 Fully booked, 10:00 Available, 11:00 Fully booked, written out.'),
    L('Passo 3, "Seus dados": rótulos visíveis acima dos campos "Nome completo" e "Telefone com DDD".', 'Step 3, "Your details": visible labels above the "Full name" and "Phone with area code" fields.'),
    L('Botão "Confirmar agendamento".', '"Confirm booking" button.'),
    L('Exemplo de erro: "Informe o telefone com DDD, por exemplo (11) 91234-5678."', 'Error example: "Enter the phone number with area code, e.g. (11) 91234-5678."'),
  ],
    h('div', { class: 'ag-b' },
      h('div', { class: 'ag-b-topo' }, h('span', { class: 'ag-b-org' }, L('Casa do Cidadão', 'Citizen\'s House')), h('strong', {}, L('Agendar atendimento', 'Book an appointment'))),
      h('p', { class: 'ag-b-passo' }, L('1. Escolha o serviço', '1. Choose the service')),
      h('ul', { class: 'ag-b-servicos' },
        servico('documento', L('Segunda via do RG', 'Replacement ID card'), true),
        servico('carteira', L('Carteira de trabalho', 'Work card')),
        servico('casa', L('Comprovante de residência', 'Proof of address')),
        servico('pessoa', L('Outros documentos', 'Other documents'))),
      h('p', { class: 'ag-b-passo' }, L('2. Escolha o horário · sáb 14/12', '2. Choose a time · Sat 14 Dec')),
      h('ul', { class: 'ag-b-horas' }, hora('08:00', 1), hora('09:00', 0), hora('10:00', 1), hora('11:00', 0)),
      h('p', { class: 'ag-b-passo' }, L('3. Seus dados', '3. Your details')),
      h('div', { class: 'ag-b-campo' }, h('span', { class: 'ag-b-rot' }, L('Nome completo', 'Full name')), h('span', { class: 'ag-b-input' })),
      h('div', { class: 'ag-b-campo erro' }, h('span', { class: 'ag-b-rot' }, L('Telefone com DDD', 'Phone with area code')), h('span', { class: 'ag-b-input' }, '9123-45'),
        h('span', { class: 'ag-b-msg' }, L('Informe o telefone com DDD, por exemplo (11) 91234-5678.', 'Enter the phone number with area code, e.g. (11) 91234-5678.'))),
      h('span', { class: 'ag-b-botao' }, L('Confirmar agendamento', 'Confirm booking'))));
}

function campoErro() {
  return h('figure', { class: 'maquete maquete-larga' },
    h('figcaption', { class: 'maquete-rotulo' }, L('Cadastro de voluntários', 'Volunteer sign-up')),
    h('div', { class: 'janela' },
      h('div', { class: 'ce-campo' }, h('span', { class: 'ce-rot' }, L('Nome', 'Name')), h('span', { class: 'ce-input' }, 'Ana Souza')),
      h('div', { class: 'ce-campo' }, h('span', { class: 'ce-rot' }, L('Telefone', 'Phone')), h('span', { class: 'ce-input erro' }, '9123-45')),
      h('span', { class: 'ce-botao' }, L('Enviar', 'Send'))),
    h('p', { class: 'maquete-desc-curta' }, L('Descrição: o campo Telefone, preenchido com "9123-45", só ganha uma borda vermelha. Nenhum texto explica o erro.', 'Description: the Phone field, filled with "9123-45", only gets a red border. No text explains the error.')));
}

// Painel da Cozinha Ipê, alterado ao vivo pelas etapas da missão de acessibilidade.
// op: { corTexto, sinais: Set, cinza, foco: { ordem, visivel, atual } }
export const PEDIDOS = [
  { n: 201, end: 'Rua das Flores, 12', st: 'ok' },
  { n: 202, end: 'Av. do Rio, 340', st: 'caminho' },
  { n: 203, end: 'Travessa Ipê, 7', st: 'ok' },
  { n: 204, end: 'Rua Aurora, 88', st: 'falha' },
];
function painel(op = {}) {
  const sinais = op.sinais || new Set();
  const cor = op.corTexto || '#9AA3AE';
  const foco = op.foco;
  const ordem = foco?.ordem || [];
  const marcaFoco = (id, el) => {
    if (!foco) return el;
    const i = ordem.indexOf(id);
    el.classList.add('pn-ctl');
    if (foco.atual === id) el.classList.add(foco.visivel ? 'pn-foco' : 'pn-foco-oculto');
    el.append(h('span', { class: 'pn-ordem', 'aria-hidden': 'true' }, String(i + 1)));
    return el;
  };
  const status = st => {
    const nome = { ok: L('Entregue', 'Delivered'), caminho: L('A caminho', 'On the way'), falha: L('Falhou', 'Failed') }[st];
    const simb = { ok: '✓', caminho: '⋯', falha: '✕' }[st];
    return h('span', { class: `pn-st pn-${st}${sinais.has('vibrante') ? ' vibrante' : ''}` },
      h('span', { class: 'pn-ponto', 'aria-hidden': 'true' }),
      sinais.has('icone') ? h('span', { class: 'pn-simb', role: 'img', 'aria-label': nome }, simb) : null,
      sinais.has('rotulo') ? h('span', { class: 'pn-rot' }, nome) : (sinais.has('icone') ? null : h('span', { class: 'sr' }, L('(status só por cor)', '(status by colour only)'))));
  };
  return h('figure', { class: `maquete maquete-larga painel${op.cinza ? ' cinza' : ''}` },
    h('figcaption', { class: 'maquete-rotulo' }, L('Painel de pedidos · Cozinha Comunitária Ipê', 'Order dashboard · Ipê Community Kitchen')),
    h('div', { class: 'janela pn', style: { '--txt': cor } },
      h('div', { class: 'pn-topo' },
        marcaFoco('menu', h('span', { class: 'pn-btn' }, icone('menu', 18), L('Menu', 'Menu'))),
        h('strong', { class: 'pn-titulo' }, L('Pedidos de hoje', 'Today\'s orders')),
        marcaFoco('buscar', h('span', { class: 'pn-busca' }, icone('lupa', 16), L('Buscar pedido', 'Search orders')))),
      h('div', { class: 'pn-barra' },
        marcaFoco('filtro', h('span', { class: 'pn-btn' }, icone('filtro', 16), L('Filtrar por status', 'Filter by status'))),
        marcaFoco('exportar', h('span', { class: 'pn-btn' }, icone('baixar', 16), L('Exportar', 'Export')))),
      h('div', { class: 'pn-rolar', tabindex: '0', role: 'region', 'aria-label': L('Tabela de pedidos (role para o lado se precisar)', 'Orders table (scroll sideways if needed)') }, h('table', { class: 'pn-tab' },
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, L('Pedido', 'Order')), h('th', { scope: 'col' }, L('Endereço', 'Address')), h('th', { scope: 'col' }, 'Status'), h('th', { scope: 'col' }, h('span', { class: 'sr' }, L('Ações', 'Actions'))))),
        h('tbody', {}, PEDIDOS.map(p => h('tr', { class: p.st === 'falha' && sinais.has('piscar') ? 'pisca' : '' },
          h('td', {}, `#${p.n}`), h('td', {}, p.end), h('td', {}, status(p.st)),
          h('td', {}, p.st === 'falha' ? marcaFoco('reenviar', h('span', { class: 'pn-btn mini' }, L('Reenviar', 'Resend'))) : null))))))));
}


// Módulo 06: a programação do Centro Cultural Aroeira no computador, antes de virar celular.
function programacaoDesktop() {
  const oficina = (nome, quando, vagas) => h('li', { class: 'pd-of' }, h('span', { class: 'pd-of-nome' }, nome), h('span', { class: 'pd-of-info' }, `${quando} · ${vagas}`), h('span', { class: 'pd-of-bt' }, L('Inscrever-se', 'Sign up')));
  return h('figure', { class: 'maquete maquete-larga' },
    h('figcaption', { class: 'maquete-rotulo' }, L('Programação no computador · Centro Cultural Aroeira', 'Programme on desktop · Aroeira Cultural Centre')),
    h('div', { class: 'janela pd' },
      h('div', { class: 'pd-topo' }, h('span', { class: 'pd-logo' }, 'Aroeira'), h('span', { class: 'pd-menu' }, L('Programação · Espaços · Sobre · Contato', 'Programme · Spaces · About · Contact')), h('span', { class: 'pd-busca' }, icone('lupa', 14), L('Buscar oficina', 'Search workshops'))),
      h('div', { class: 'pd-faixa' }, L('Dezembro na Aroeira: 24 oficinas gratuitas', 'December at Aroeira: 24 free workshops')),
      h('div', { class: 'pd-corpo' },
        h('div', { class: 'pd-filtros' }, h('strong', {}, L('Filtrar', 'Filter')), h('span', {}, L('Dia', 'Day')), h('span', {}, L('Idade', 'Age')), h('span', {}, L('Tema', 'Theme'))),
        h('ul', { class: 'pd-lista' },
          oficina(L('Xilogravura para iniciantes', 'Woodcut for beginners'), L('sáb 14h', 'Sat 2pm'), L('8 vagas', '8 places')),
          oficina(L('Roda de leitura', 'Reading circle'), L('qua 19h', 'Wed 7pm'), L('12 vagas', '12 places')),
          oficina(L('Violão do zero', 'Guitar from scratch'), L('ter 18h', 'Tue 6pm'), L('2 vagas', '2 places'))),
        h('div', { class: 'pd-mapa', 'aria-hidden': 'true' }, h('span', {}, L('Mapa', 'Map')))),
      h('div', { class: 'pd-parceiros' }, L('Parceiros: Secretaria de Cultura · Biblioteca Ipê · Rádio Comunitária', 'Partners: Culture Department · Ipê Library · Community Radio'))),
    h('p', { class: 'maquete-desc-curta' }, L('Descrição: no computador, o topo tem logotipo, menu em linha e busca. Abaixo, uma faixa larga de destaque. No meio, três colunas: filtros à esquerda, a lista de oficinas com o botão "Inscrever-se" em cada uma, e um mapa à direita. No rodapé, os parceiros.', 'Description: on desktop, the header has a logo, an inline menu and search. Below, a wide highlight banner. In the middle, three columns: filters on the left, the workshop list with a "Sign up" button on each, and a map on the right. The footer lists partners.')));
}

// Módulo 07: três telas do mesmo serviço, cada uma com um botão e um aviso de erro diferentes.
function botoesBaguncados() {
  const tela = (titulo, bt, btCls, erro, erroCls) => h('div', { class: 'bb-tela' },
    h('p', { class: 'bb-titulo' }, titulo),
    h('span', { class: `bb-erro ${erroCls}` }, erro),
    h('span', { class: `bb-bt ${btCls}` }, bt));
  return h('figure', { class: 'maquete maquete-larga' },
    h('figcaption', { class: 'maquete-rotulo' }, L('Três telas da inscrição · Centro Cultural Aroeira', 'Three sign-up screens · Aroeira Cultural Centre')),
    h('div', { class: 'bb' },
      tela(L('Escolher oficina', 'Choose a workshop'), L('PRÓXIMO', 'NEXT'), 'bb-bt1', L('Selecione algo', 'Select something'), 'bb-e1'),
      tela(L('Seus dados', 'Your details'), L('Continuar →', 'Continue →'), 'bb-bt2', L('Erro no formulário!', 'Form error!'), 'bb-e2'),
      tela(L('Confirmar', 'Confirm'), L('ok', 'ok'), 'bb-bt3', L('Falhou. Tente mais tarde.', 'Failed. Try later.'), 'bb-e3')),
    h('p', { class: 'maquete-desc-curta' }, L('Descrição: cada tela tem um botão principal diferente: "PRÓXIMO" em maiúsculas, retangular e azul; "Continuar →" em verde com cantos redondos; "ok" pequeno, só com texto sublinhado. Os avisos de erro também mudam: um texto cinza solto, um alerta vermelho com exclamação e uma faixa amarela. Nenhum diz o que fazer.', 'Description: each screen has a different primary button: "NEXT" in capitals, rectangular and blue; "Continue →" in green with round corners; a small "ok", just underlined text. The error notices also change: loose grey text, a red alert with an exclamation mark and a yellow strip. None says what to do.')));
}

// Módulo 10: painel de linhas do transporte municipal, para a avaliação heurística.
function painelTransporte(op = {}) {
  const z = fabricaZonas(op);
  const linha = (cod, cor, prev) => h('li', { class: 'pt-linha' }, h('span', { class: 'pt-cor', style: { '--c': cor }, 'aria-hidden': 'true' }), h('span', { class: 'pt-cod' }, cod), h('span', { class: 'pt-prev' }, prev));
  return h('figure', { class: 'maquete maquete-larga' },
    h('figcaption', { class: 'maquete-rotulo' }, L('Painel de linhas · Transporte Jacarandá', 'Line board · Jacarandá Transit')),
    h('div', { class: 'janela pt' },
      z('logo', h('div', { class: 'pt-topo' }, h('span', { class: 'pt-logo' }, 'TJ'), h('span', {}, L('Transporte Jacarandá', 'Jacarandá Transit')))),
      z('alerta', h('p', { class: 'pt-alerta' }, L('⚠ OPERAÇÃO PARCIAL — CÓD. 7', '⚠ PARTIAL OPERATION — CODE 7'))),
      z('filtro', h('p', { class: 'pt-filtro' }, L('Filtro: Centro (volta para "Todas" a cada atualização)', 'Filter: Downtown (resets to "All" on every refresh)'))),
      h('div', { class: 'pt-meio' },
        z('codigos', h('ul', { class: 'pt-lista' },
          linha('L-0412', '#5145A8', L('Previsão 14:32', 'ETA 14:32')),
          linha('L-0730', '#0B6378', L('em 6 min', 'in 6 min')),
          linha('L-1105', '#8A5A00', '14h40')))),
      z('previsao', h('p', { class: 'pt-legenda' }, L('Horários em três formatos: "Previsão 14:32", "em 6 min" e "14h40"', 'Times in three formats: "ETA 14:32", "in 6 min" and "14h40"'))),
      z('mapa', h('div', { class: 'pt-mapa', 'aria-hidden': 'true' }, h('span', {}, L('Mapa ilustrado da cidade', 'Illustrated city map')))),
      z('atualizado', h('p', { class: 'pt-atual' }, L('dados de 13:45', 'data from 13:45')))));
}

export const MAQUETES = { 'agenda-a': agendaA, 'agenda-b': agendaB, 'campo-erro': campoErro, painel, 'programacao-desktop': programacaoDesktop, 'botoes-baguncados': botoesBaguncados, 'painel-transporte': painelTransporte };
