// Regras de avaliação e solubilidade das missões do Morpho.ux.
// Uso: node --test testes/logica.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { contraste, razaoExibida, passaContraste, avaliarClassificacao, avaliarMarcacao, avaliarSinais, avaliarFoco, mover, caminhoAte, avaliarEstrutura, avaliarWireframe, avaliarOrdem, avaliarEstados, lerNumero, avaliarMetricas, pontuacaoRubrica, avaliarRubrica } from '../js/logica.js';

const ler = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const missoes = readdirSync(new URL('../conteudo/missoes/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => ler(`conteudo/missoes/${f}`));
const etapasDe = m => [...m.etapas, m.transferencia];
const num = s => parseFloat(String(s).replace(',', '.'));

test('contraste segue a fórmula da WCAG', () => {
  assert.equal(razaoExibida(contraste('#000000', '#FFFFFF')), 21);
  assert.equal(razaoExibida(contraste('#FFFFFF', '#FFFFFF')), 1);
  assert.equal(contraste('#123456', '#FFFFFF'), contraste('#FFFFFF', '#123456'));
  // valor de referência conhecido: #767676 sobre branco ≈ 4,54:1
  assert.ok(Math.abs(contraste('#767676', '#FFFFFF') - 4.54) < 0.01);
  assert.equal(passaContraste('#777777', '#FFFFFF'), false); // ≈ 4,48:1
  assert.throws(() => contraste('azul', '#fff'));
});

test('razaoExibida não arredonda para cima até passar', () => {
  assert.equal(razaoExibida(4.4999), 4.49);
});

test('classificação: vazios, erros e acerto', () => {
  const itens = [{ certo: 'a' }, { certo: 'b' }];
  assert.deepEqual(avaliarClassificacao(itens, [null, 'b']).vazios, [0]);
  assert.deepEqual(avaliarClassificacao(itens, ['b', 'b']).erros, [0]);
  assert.equal(avaliarClassificacao(itens, ['a', 'b']).ok, true);
});

test('marcação: mínimo de problemas reais e nenhuma questão de gosto', () => {
  const zonas = [{ id: 'g', problema: false }, { id: 'p1', problema: true }, { id: 'p2', problema: true }, { id: 'p3', problema: true }];
  assert.equal(avaliarMarcacao(zonas, ['p1', 'p2'], 2).ok, true);
  assert.equal(avaliarMarcacao(zonas, ['p1'], 2).faltam, 1);
  assert.equal(avaliarMarcacao(zonas, ['p1', 'p2', 'g'], 2).ok, false);
  assert.deepEqual(avaliarMarcacao(zonas, ['p1', 'p2', 'g'], 2).falsos, ['g']);
});

test('sinais: rótulo exigido, piscar proibido', () => {
  const def = { exige: ['rotulo'], proibe: ['piscar'] };
  assert.equal(avaliarSinais(def, ['rotulo']).ok, true);
  assert.equal(avaliarSinais(def, ['rotulo', 'icone']).ok, true);
  assert.equal(avaliarSinais(def, ['rotulo', 'piscar']).motivo, 'piscar');
  assert.equal(avaliarSinais(def, ['vibrante']).motivo, 'soVibrante');
  assert.equal(avaliarSinais(def, ['icone']).motivo, 'semRotulo');
  assert.equal(avaliarSinais(def, []).motivo, 'semRotulo');
});

test('foco: ordem e contorno visível', () => {
  const certa = ['a', 'b', 'c'];
  assert.equal(avaliarFoco(['a', 'b', 'c'], certa, true).ok, true);
  assert.equal(avaliarFoco(['a', 'b', 'c'], certa, false).ok, false);
  assert.equal(avaliarFoco(['b', 'a', 'c'], certa, true).posCertas, 1);
  assert.deepEqual(mover(['a', 'b', 'c'], 0, 1), ['b', 'a', 'c']);
  assert.deepEqual(mover(['a', 'b', 'c'], 0, -1), ['a', 'b', 'c']);
});

test('cada missão começa sem estar resolvida e as demonstrações resolvem', () => {
  for (const m of missoes) {
    for (const e of etapasDe(m)) {
      const onde = `${m.id}/${e.id}`;
      if (e.tipo === 'classificar') {
        assert.equal(avaliarClassificacao(e.itens, e.itens.map(i => i.certo)).ok, true, onde);
        assert.equal(avaliarClassificacao(e.itens, e.itens.map(() => null)).ok, false, onde);
      }
      if (e.tipo === 'telas' && e.acao === 'marcar') {
        assert.equal(avaliarMarcacao(e.zonas, e.zonas.filter(z => z.problema).map(z => z.id), e.minimo).ok, true, onde);
        assert.equal(avaliarMarcacao(e.zonas, e.zonas.map(z => z.id), e.minimo).ok, false, `${onde}: marcar tudo não pode passar`);
      }
      if (e.tipo === 'contraste') {
        assert.equal(passaContraste(e.inicial, e.fundo, e.alvo), false, `${onde}: a cor inicial já passa`);
        assert.ok(e.cores.some(c => passaContraste(c.hex, e.fundo, e.alvo)), `${onde}: nenhuma cor passa`);
        assert.ok(e.cores.some(c => c.hex === e.inicial), onde);
      }
      if (e.tipo === 'sinais') {
        assert.equal(avaliarSinais(e, e.exige).ok, true, onde);
        assert.equal(avaliarSinais(e, e.opcoes.map(o => o.id)).ok, false, `${onde}: ligar tudo não pode passar`);
        for (const motivo of ['semRotulo', 'soVibrante', 'piscar']) assert.ok(e.fbs[motivo], `${onde}: falta feedback ${motivo}`);
      }
      if (e.tipo === 'foco') {
        assert.equal(avaliarFoco(e.certa, e.certa, true).ok, true, onde);
        assert.equal(avaliarFoco(e.inicial, e.certa, true).ok, false, `${onde}: a ordem inicial já está certa`);
        assert.deepEqual([...e.inicial].sort(), e.elementos.map(x => x.id).sort(), onde);
      }
      if (e.tipo === 'arvore') {
        const caminho = caminhoAte(e.arvore, e.alvo);
        assert.ok(caminho && caminho.length >= 2, `${onde}: o alvo precisa estar dentro de uma seção`);
        assert.ok(e.acharam < e.participantes / 2, `${onde}: o teste antigo deveria mostrar o problema`);
      }
      if (e.tipo === 'estrutura') {
        const votado = Object.fromEntries(e.itens.map(i => [i.id, i.grupoVotado]));
        assert.equal(avaliarEstrutura(e.itens, votado).ok, true, onde);
        assert.equal(avaliarEstrutura(e.itens, {}).ok, false, onde);
        for (const it of e.itens.filter(i => i.votos != null)) assert.ok(it.votos > 0 && it.votos <= (e.participantes || 12), `${onde}/${it.id}: votos`);
      }
      if (e.tipo === 'wireframe') {
        assert.equal(avaliarWireframe(e.solucao, e.regras).ok, true, `${onde}: a solução da demonstração não passa`);
        assert.equal(avaliarWireframe(e.inicial, e.regras).ok, false, `${onde}: a tela inicial já passa`);
        const todosGrandes = e.blocos.map(b => ({ id: b.id, tamanho: 'grande' }));
        assert.equal(avaliarWireframe(todosGrandes, e.regras).ok, false, `${onde}: tudo na tela e grande não pode passar`);
        for (const f of avaliarWireframe(e.inicial, e.regras).falhas) assert.ok(e.fbs[f], `${onde}: falta retorno para ${f}`);
      }
      if (e.tipo === 'ordenar') {
        const certa = e.itens.slice().sort((a, b) => a.nivel - b.nivel).map(i => i.id);
        assert.equal(avaliarOrdem(e.itens, certa).ok, true, onde);
        assert.equal(avaliarOrdem(e.itens, e.inicial).ok, false, `${onde}: a ordem inicial já está certa`);
        assert.deepEqual([...e.inicial].sort(), e.itens.map(i => i.id).sort(), onde);
        for (const id of avaliarOrdem(e.itens, e.inicial).foraDoLugar) assert.ok(e.itens.find(i => i.id === id).fb, `${onde}: falta fb de ${id}`);
      }
      if (e.tipo === 'estados') {
        const exigidos = Object.fromEntries(e.componentes.map(c => [c.id, Object.keys(c.estados).filter(k => c.estados[k] === 'exige')]));
        const tudo = Object.fromEntries(e.componentes.map(c => [c.id, Object.keys(c.estados)]));
        assert.equal(avaliarEstados(e.componentes, exigidos).ok, true, onde);
        assert.equal(avaliarEstados(e.componentes, e.inicial || {}).ok, false, `${onde}: já começa resolvida`);
        assert.equal(avaliarEstados(e.componentes, tudo).ok, false, `${onde}: marcar tudo não pode passar`);
        for (const c of e.componentes) {
          assert.deepEqual(Object.keys(c.estados).sort(), e.estados.map(x => x.id).sort(), `${onde}/${c.id}: estados`);
          for (const [k, r] of Object.entries(c.estados)) if (r !== 'opcional') assert.ok(c.fbs?.[k] || e.fbPadrao, `${onde}/${c.id}: falta fb de ${k}`);
        }
      }
      if (e.tipo === 'fluxo') {
        const telas = new Set(e.telas.map(t => t.id));
        assert.ok(telas.has(e.inicio), onde);
        const acoes = e.telas.flatMap(t => t.acoes.map(a => ({ id: `${t.id}.${a.id}`, aceitos: a.aceitos, fb: a.fb })));
        for (const a of acoes) { assert.ok(a.aceitos.length && a.aceitos.every(x => telas.has(x)), `${onde}/${a.id}: destino inexistente`); assert.ok(a.fb, `${onde}/${a.id}: falta fb`); }
        assert.equal(avaliarEstrutura(acoes, Object.fromEntries(acoes.map(a => [a.id, a.aceitos[0]]))).ok, true, onde);
        assert.equal(avaliarEstrutura(acoes, {}).ok, false, onde);
        // toda tela é alcançável a partir do início com a solução
        const alc = new Set([e.inicio]); let mudou = true;
        while (mudou) { mudou = false; for (const t of e.telas) if (alc.has(t.id)) for (const a of t.acoes) for (const d of a.aceitos) if (!alc.has(d)) { alc.add(d); mudou = true; } }
        assert.equal(alc.size, telas.size, `${onde}: há tela que nunca é alcançada`);
      }
      if (e.tipo === 'metricas') {
        const certas = Object.fromEntries(e.campos.map(c => [c.id, String(c.certo).replace('.', ',')]));
        assert.equal(avaliarMetricas(e.campos, certas).ok, true, onde);
        assert.equal(avaliarMetricas(e.campos, {}).ok, false, onde);
        for (const c of e.campos) assert.ok(c.fb && c.dica, `${onde}/${c.id}: falta fb ou dica`);
      }
      if (e.tipo === 'rubrica') {
        assert.equal(e.dimensoes.reduce((a, d) => a + d.peso, 0), 100, `${onde}: pesos devem somar 100`);
        assert.equal(avaliarRubrica(e.dimensoes, e.dimensoes.map(d => d.referencia)).ok, true, onde);
        assert.equal(avaliarRubrica(e.dimensoes, e.dimensoes.map(() => null)).ok, false, onde);
        assert.equal(e.niveis.length, 4, onde);
      }
    }
  }
});

test('as razões de contraste citadas nos textos batem com o cálculo', () => {
  const m = missoes.find(x => x.id === 'informacao-invisivel');
  const e = m.etapas.find(x => x.tipo === 'contraste');
  const demo = e.pistas[2].pt;
  for (const [, hex, valor] of demo.matchAll(/\((#[0-9A-F]{6})\) dá cerca de ([\d,]+):1/gi)) {
    assert.ok(Math.abs(contraste(hex, e.fundo) - num(valor)) < 0.06, `${hex}: texto diz ${valor}`);
  }
  const bib = ler('conteudo/biblioteca.json').conceitos.find(c => c.id === 'contraste');
  for (const [, hex, valor] of bib.ex.pt.matchAll(/(#[0-9A-F]{6}) sobre branco dá cerca de ([\d,]+):1|(#[0-9A-F]{6}) dá cerca de ([\d,]+):1/gi)) {
    if (hex) assert.ok(Math.abs(contraste(hex, '#FFFFFF') - num(valor)) < 0.06, `${hex}: biblioteca diz ${valor}`);
  }
  assert.ok(Math.abs(contraste('#5F6B7A', '#FFFFFF') - 5.4) < 0.06);
});

test('os números citados nas opções certas batem com as tabelas', () => {
  const m = missoes.find(x => x.id === 'first-look');
  const ev = m.etapas.find(x => x.id === 'evidencias');
  const linhas = ev.tabela.linhas.map(l => l.slice(1).join(' '));
  assert.ok(linhas.some(l => l.includes('5 / 10') && l.includes('9 / 10')));
  assert.ok(ev.opcoes.find(o => o.ok).texto.pt.includes('10 pessoas'));
  const t = m.transferencia;
  assert.ok(t.tabela.linhas[0].includes('6 / 10') && t.tabela.linhas[0].includes('9 / 10'));
});

test('árvore, estrutura e wireframe: regras básicas', () => {
  const arv = [{ id: 'a', filhos: [{ id: 'b', filhos: [{ id: 'c' }] }] }, { id: 'd' }];
  assert.deepEqual(caminhoAte(arv, 'c'), ['a', 'b', 'c']);
  assert.deepEqual(caminhoAte(arv, 'd'), ['d']);
  assert.equal(caminhoAte(arv, 'x'), null);
  const itens = [{ id: 'x', aceitos: ['g1', 'g2'] }, { id: 'y', aceitos: ['g1'] }];
  assert.equal(avaliarEstrutura(itens, { x: 'g2', y: 'g1' }).ok, true);
  assert.deepEqual(avaliarEstrutura(itens, { x: 'g3' }).errados, ['x']);
  assert.deepEqual(avaliarEstrutura(itens, { x: 'g3' }).vazios, ['y']);
  const regras = { visiveis: ['a'], ocultos: ['z'], noTopo: { ids: ['a'], n: 1 }, grande: ['a'], maxGrandes: 1 };
  assert.equal(avaliarWireframe([{ id: 'a', tamanho: 'grande' }, { id: 'b', tamanho: 'medio' }], regras).ok, true);
  assert.deepEqual(avaliarWireframe([{ id: 'b', tamanho: 'grande' }, { id: 'a', tamanho: 'grande' }, { id: 'z', tamanho: 'pequeno' }], regras).falhas,
    ['oculto:z', 'topo:a', 'maxGrandes']);
  assert.deepEqual(avaliarWireframe([], regras).falhas, ['visivel:a']);
});

test('ordenar, estados, métricas e rubrica: regras básicas', () => {
  const itens = [{ id: 'a', nivel: 1 }, { id: 'b', nivel: 2 }, { id: 'c', nivel: 2 }, { id: 'd', nivel: 3 }];
  assert.equal(avaliarOrdem(itens, ['a', 'c', 'b', 'd']).ok, true, 'empate pode trocar de lugar');
  assert.deepEqual(avaliarOrdem(itens, ['b', 'a', 'c', 'd']).foraDoLugar, ['b']);
  assert.equal(avaliarOrdem(itens, ['a', 'b', 'd']).ok, false);
  const comps = [{ id: 'bt', estados: { normal: 'exige', erro: 'nao', carregando: 'opcional' } }];
  assert.equal(avaliarEstados(comps, { bt: ['normal'] }).ok, true);
  assert.equal(avaliarEstados(comps, { bt: ['normal', 'carregando'] }).ok, true);
  assert.deepEqual(avaliarEstados(comps, { bt: ['erro'] }), { ok: false, faltam: ['bt:normal'], sobram: ['bt:erro'] });
  assert.equal(lerNumero('80%'), 80);
  assert.equal(lerNumero(' 0,8 '), 0.8);
  assert.equal(lerNumero('oito'), null);
  assert.equal(avaliarMetricas([{ id: 'x', certo: 80, tolerancia: 0.5 }], { x: '80,4' }).ok, true);
  assert.deepEqual(avaliarMetricas([{ id: 'x', certo: 80 }, { id: 'y', certo: 1 }], { x: '79' }), { ok: false, vazios: ['y'], erros: ['x'] });
  const dims = [{ peso: 20, referencia: 3 }, { peso: 20, referencia: 2 }, { peso: 25, referencia: 2 }, { peso: 25, referencia: 3 }, { peso: 10, referencia: 1 }];
  assert.equal(pontuacaoRubrica(dims, [3, 3, 3, 3, 3]), 100);
  assert.equal(pontuacaoRubrica(dims, [0, 0, 0, 0, 0]), 0);
  assert.equal(pontuacaoRubrica(dims, dims.map(d => d.referencia)), 78.3);
  assert.equal(avaliarRubrica(dims, [2, 3, 1, 2, 2]).ok, true, 'a até um nível da referência passa');
  assert.deepEqual(avaliarRubrica(dims, [0, 2, 2, 3, 1]).longe, [0]);
});

test('os números do módulo 04 batem entre etapas', () => {
  const m = missoes.find(x => x.id === 'onde-esta-meu-jogo');
  const arv = m.etapas.find(x => x.tipo === 'arvore');
  const re = m.etapas.find(x => x.id === 'reteste');
  assert.equal(re.tabela.linhas[0][1], `${arv.acharam} / ${arv.participantes}`);
  assert.ok(arv.concluido.pt.includes(`${arv.acharam} de ${arv.participantes}`));
  assert.ok(arv.concluido.pt.includes(`${arv.procuraram.conta} foram`));
  const est = m.etapas.find(x => x.tipo === 'estrutura');
  for (const it of est.itens.filter(i => est.pistas[1].pt.includes(i.nome.pt))) assert.ok(est.pistas[1].pt.includes(`${it.votos} de 12`));
});

test('todo termo cobrado no "classificar" foi explicado antes, em "Antes de começar"', () => {
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  for (const m of missoes) {
    assert.equal(m.etapas[0].tipo, 'conceitos', `${m.id}: começa sem explicar os termos`);
    const termos = m.etapas[0].cartoes.filter(c => !c.naEtapa).map(c => norm(c.termo.pt)).join(' | ');
    for (const e of m.etapas.filter(x => x.tipo === 'classificar')) {
      for (const c of e.categorias) assert.ok(termos.includes(norm(c.id)), `${m.id}: "${c.nome.pt}" é cobrado sem ter sido explicado`);
    }
  }
});

test('a duração anunciada cobre a leitura e as interações', () => {
  const palavras = o => typeof o === 'string' ? 0 : Array.isArray(o) ? o.reduce((a, x) => a + palavras(x), 0)
    : o && typeof o === 'object' ? (typeof o.pt === 'string' ? o.pt.split(/\s+/).length : Object.entries(o).filter(([k]) => k !== 'pistas').reduce((a, [, v]) => a + palavras(v), 0)) : 0;
  for (const m of missoes) {
    const leitura = palavras(m) / 200;                       // 200 palavras por minuto
    const interacoes = (m.etapas.filter(e => e.tipo !== 'conceitos').length + 2) * 1.2; // + transferência e portfólio
    assert.ok(m.duracao >= Math.round(leitura + interacoes), `${m.id}: anuncia ${m.duracao} min, mas leva uns ${Math.round(leitura + interacoes)}`);
  }
});

test('contraste do "Termo novo" passa no AA', () => {
  assert.ok(contraste('#0B6378', '#DDF1F6') >= 4.5);
});

test('certificado: o mínimo no banco é o número de missões jogáveis', () => {
  const mod = ler('conteudo/modulos.json');
  const jogaveis = new Set(mod.modulos.flatMap(m => m.missoes));
  const sql = readFileSync(new URL('../supabase/esquema.sql', import.meta.url), 'utf8');
  const linha = sql.match(/\('ux',\s*'MUX'.*?'concluida',\s*(\d+)\)/);
  assert.ok(linha, 'regra do certificado não encontrada em supabase/esquema.sql');
  assert.equal(Number(linha[1]), jogaveis.size, 'suba o mínimo do certificado junto com as missões novas');
});

test('progresso de dois aparelhos se junta sem perder nada', async () => {
  const E = await import('../js/estado.js');
  E.carregar();
  E.registrarEtapa('first-look', 'antes');
  E.registrarEtapa('first-look', 'vocabulario', { demo: true });
  E.concluirMissao('informacao-invisivel');
  E.salvarNota('first-look', 'nota curta');
  const nuvem = {
    missoes: {
      'first-look': { etapas: { vocabulario: { ok: true, demo: false, em: 1 }, palpite: { ok: true, em: 2 } }, transf: null, portfolio: null, erros: [], previsoes: ['A'], concluida: false, xp: 20 },
      'duas-entradas': { etapas: { antes: { ok: true, em: 3 } }, transf: null, portfolio: null, erros: [], previsoes: [], concluida: true, concluidaEm: 5, xp: 10 },
    },
    notas: { 'first-look': 'nota bem mais longa da nuvem' },
  };
  E.juntarProgresso(nuvem);
  const st = E.estado();
  assert.deepEqual(Object.keys(st.missoes['first-look'].etapas).sort(), ['antes', 'palpite', 'vocabulario']);
  assert.equal(st.missoes['first-look'].etapas.vocabulario.demo, false, 'fica o melhor resultado (sem demonstração)');
  assert.equal(st.missoes['duas-entradas'].concluida, true);
  assert.equal(st.missoes['informacao-invisivel'].concluida, true);
  assert.equal(st.notas['first-look'], 'nota bem mais longa da nuvem');
  assert.equal(st.xp, Object.values(st.missoes).reduce((s, m) => s + m.xp, 0));
  assert.equal(st.missoes['first-look'].xp, 30);
  const p = E.progresso();
  assert.ok(!('ajustes' in p) && !('lang' in p), 'idioma e ajustes não vão para a nuvem');
});
