// Tipo "arvore": um teste de árvore. O menu aparece só com os nomes; a pessoa abre seções
// e escolhe onde acha que a tarefa está. Cada lugar visitado vira dado e é comparado
// com o que os participantes simulados fizeram.
import { tx, L } from '../i18n.js';
import { h, ic, som, anunciar, tabela } from '../ui.js';
import { caminhoAte } from '../logica.js';

export function etapa(ctx, def) {
  const total = def.participantes;
  const nomes = {};
  (function indexar(nos) { nos.forEach(n => { nomes[n.id] = tx(n.nome); if (n.filhos) indexar(n.filhos); }); })(def.arvore);
  const visitados = [];
  const ramos = {}; // id -> {botao, lista}
  const folhas = {};
  let concluido = false;

  const quantos = id => def.procuraram?.[id];
  function visitar(id) {
    if (!visitados.includes(id)) visitados.push(id);
    desenharTrilha();
  }

  function abrir(id, aberto) {
    const r = ramos[id];
    r.botao.setAttribute('aria-expanded', String(aberto));
    r.lista.hidden = !aberto;
  }

  function no(n, nivel) {
    if (n.filhos) {
      const lista = h('ul', { class: 'arv-lista', role: 'group', hidden: true }, n.filhos.map(f => no(f, nivel + 1)));
      const botao = h('button', { type: 'button', class: 'arv-ramo', 'aria-expanded': 'false', onclick: () => {
        const aberto = botao.getAttribute('aria-expanded') !== 'true';
        abrir(n.id, aberto);
        if (aberto) {
          visitar(n.id);
          ctx.log(L(`Abriu "${tx(n.nome)}"`, `Opened "${tx(n.nome)}"`));
          som('clique');
        }
      } }, ic('seta', 'ic arv-seta'), h('span', {}, tx(n.nome)));
      ramos[n.id] = { botao, lista };
      return h('li', { class: 'arv-item', style: { '--nivel': nivel } }, botao, lista);
    }
    const escolher = h('button', { type: 'button', class: 'btn alt mini arv-escolher', 'aria-label': L(`Escolher "${tx(n.nome)}"`, `Choose "${tx(n.nome)}"`), onclick: () => escolherFolha(n) }, L('É aqui', 'It\'s here'));
    const linha = h('li', { class: 'arv-item arv-folha', style: { '--nivel': nivel } }, h('span', { class: 'arv-nome' }, tx(n.nome)), escolher);
    folhas[n.id] = linha;
    return linha;
  }

  function escolherFolha(n) {
    if (concluido) return;
    visitar(n.id);
    const nome = tx(n.nome);
    if (n.id === def.alvo) {
      concluido = true;
      folhas[n.id].classList.add('certo');
      arvore.querySelectorAll('.arv-escolher').forEach(b => { b.disabled = true; });
      ctx.log(L(`Escolheu "${nome}" depois de ${visitados.length} lugares`, `Chose "${nome}" after ${visitados.length} places`));
      resumo.hidden = false;
      ctx.concluir(tx(def.concluido));
      return;
    }
    folhas[n.id].classList.add('errado');
    ctx.erro(nome);
    const q = quantos(n.id);
    const dado = q ? L(` No teste, ${q} de ${total} pessoas também procuraram aqui.`, ` In the test, ${q} out of ${total} people looked here too.`) : '';
    ctx.retorno('quase', L(`Não está em "${nome}"`, `It isn't in "${nome}"`),
      L(`Faz sentido ter procurado aqui: errar num teste de árvore é informação sobre a estrutura, não sobre você.${dado}`,
        `It made sense to look here: getting it wrong in a tree test is information about the structure, not about you.${dado}`));
    anunciar(L(`Não está em ${nome}.`, `It isn't in ${nome}.`));
  }

  const trilha = h('p', { class: 'small arv-trilha', 'aria-live': 'polite' });
  function desenharTrilha() {
    trilha.textContent = visitados.length
      ? L(`Lugares visitados: ${visitados.map(id => nomes[id]).join(', ')}.`, `Places visited: ${visitados.map(id => nomes[id]).join(', ')}.`)
      : L('Você ainda não abriu nenhuma seção.', 'You haven\'t opened any section yet.');
  }
  desenharTrilha();

  const arvore = h('ul', { class: 'arvore', 'aria-label': L('Menu do app, só com os nomes', 'App menu, names only') }, def.arvore.map(n => no(n, 0)));
  const linhas = Object.entries(def.procuraram || {}).sort((a, b) => b[1] - a[1]).map(([id, n]) => [nomes[id] || id, `${n} / ${total}`]);
  linhas.push([`${nomes[def.alvo]} ✓`, `${def.acharam} / ${total}`]);
  const resumo = h('div', { class: 'arv-resumo', hidden: true },
    tabela([L('Onde os participantes procuraram', 'Where participants looked'), L('Pessoas', 'People')], linhas, L('Teste de árvore com 10 participantes (dados simulados)', 'Tree test with 10 participants (simulated data)')));

  ctx.palco.append(
    h('div', { class: 'tarefa-cartao' }, h('p', { class: 'kicker' }, L('Tarefa', 'Task')), h('p', { class: 'tarefa-texto' }, tx(def.tarefa))),
    h('div', { class: 'arv-caixa' }, arvore, trilha),
    resumo);

  ctx.pistas(def.pistas, () => {
    const caminho = caminhoAte(def.arvore, def.alvo) || [];
    caminho.slice(0, -1).forEach(id => { if (ramos[id]) { abrir(id, true); visitar(id); } });
    const alvo = folhas[def.alvo];
    alvo?.classList.add('destaque');
    alvo?.querySelector('button')?.focus();
  });
}
