// Morpho.ux: certificado com código de validação (padrão da Code Fauna, docs/certificados.md do hub).
//
// Quem decide se o curso foi concluído é o banco: a função emitir_certificado lê o progresso salvo
// na conta (tabela progresso_ux, missoes.<id>.concluida) e só então grava o certificado com um
// código único (CF-MUX-XXXX-XXXX). O navegador não consegue gravar um certificado sozinho.
// Sem conta, não há certificado: só a lista do que falta e o convite para entrar.
//
// O ajudante e o gerador de QR são os do hub, na mesma origem, carregados só nesta tela:
//   /code-fauna/js/vendor/qrcode.js e /code-fauna/js/certificado.js

import { t, tx, L, getLang } from './i18n.js';
import { h, ic, anunciar, limpar } from './ui.js';
import * as E from './estado.js';
import * as Conta from './conta.js';
import { faixaSala } from './atelier.js';

export const JOGO = 'ux';
const HUB = ['/code-fauna/js/vendor/qrcode.js', '/code-fauna/js/certificado.js'];

let promessaHub = null;
function carregarHub() {
  if (window.CodeFaunaCertificado && window.qrcode) return Promise.resolve();
  promessaHub = promessaHub || HUB.reduce((p, src) => p.then(() => new Promise((ok, falha) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = ok;
    s.onerror = () => falha(new Error(src));
    document.head.append(s);
  })), Promise.resolve()).catch(e => { promessaHub = null; throw e; });
  return promessaHub;
}

// Missões que fecham o curso: todas as jogáveis. O mínimo cadastrado no banco
// (certificado_cursos.minimo) precisa ser igual a este número.
export function situacaoCurso(C) {
  const missoes = C.ordem.map(id => C.missoes[id]).filter(Boolean);
  const feitas = missoes.filter(m => E.estado().missoes[m.id]?.concluida);
  return { missoes, feitas, completo: missoes.length > 0 && feitas.length === missoes.length };
}

const dataLonga = iso => new Date(iso).toLocaleDateString(getLang() === 'en' ? 'en-GB' : 'pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

function cartaoCertificado(cert) {
  const CF = window.CodeFaunaCertificado;
  // Carga horária: número fixo por curso, definido no ajudante do hub (docs/certificados.md, "Carga horária").
  const carga = CF.cargaHoraria?.(JOGO);
  const qr = h('div', { class: 'cert-qr' });
  qr.innerHTML = CF.qrSvg(cert.codigo, { alt: L(`QR code para validar o certificado ${cert.codigo}`, `QR code to verify certificate ${cert.codigo}`) });
  return h('article', { class: 'certificado', 'aria-label': t('certDe') },
    h('div', { class: 'cert-topo' },
      h('img', { src: 'img/icone.svg', alt: '', width: 44, height: 44 }),
      h('p', { class: 'cert-marca' }, 'Morpho.ux', h('span', {}, 'Code Fauna Studio Experiences'))),
    h('p', { class: 'cert-tipo' }, t('certDe')),
    h('p', { class: 'cert-linha' }, t('certCertificamos')),
    h('p', { class: 'cert-nome' }, cert.nome),
    h('p', { class: 'cert-linha' }, t('certConcluiu')),
    h('p', { class: 'cert-curso' }, getLang() === 'en' ? cert.curso_en : cert.curso_pt),
    h('div', { class: 'cert-rodape' },
      h('div', {},
        h('p', { class: 'cert-data' }, t('certEm', { d: dataLonga(cert.emitido_em) })),
        carga ? h('p', { class: 'cert-carga' }, t(carga === 1 ? 'certCarga1' : 'certCarga', { n: carga })) : null,
        h('p', { class: 'cert-rot' }, t('certCodigo')),
        h('p', { class: 'cert-codigo' }, cert.codigo),
        h('p', { class: 'cert-confira' }, t('certConfira'))),
      qr));
}

export function telaCertificado(main, C, { aoMudarConta } = {}) {
  const sit = situacaoCurso(C);
  const corpo = h('div', { class: 'cert-corpo' });
  limpar(main).append(h('div', { class: 'largura estreita pagina-cert' },
    h('a', { href: '#/portfolio', class: 'btn fantasma mini nao-imprimir' }, ic('voltar'), t('portfolio')),
    h('div', { class: 'nao-imprimir' }, faixaSala('testes', L('Selo de qualidade · Laboratório de testes', 'Quality seal · Testing lab'))),
    h('h1', { tabindex: '-1' }, t('certTitulo')),
    h('p', { class: 'nao-imprimir' }, t('certIntro')),
    h('section', { class: 'cert-progresso nao-imprimir', 'aria-label': t('certProgresso', { a: sit.feitas.length, b: sit.missoes.length }) },
      h('p', { class: 'cert-conta' }, t('certProgresso', { a: sit.feitas.length, b: sit.missoes.length })),
      h('ul', {}, sit.missoes.map(m => {
        const ok = !!E.estado().missoes[m.id]?.concluida;
        return h('li', { class: ok ? 'ok' : '' },
          h('span', { class: 'cert-marca-item', 'aria-hidden': 'true' }, ok ? ic('ok') : ''),
          h('a', { href: `#/missao/${m.id}` }, `${t('modulo')} ${String(m.modulo).padStart(2, '0')} · ${tx(m.titulo)}`),
          h('span', { class: 'sr' }, ok ? ` (${t('concluida')})` : ''));
      }))),
    corpo,
    h('p', { class: 'small nao-imprimir' }, t('certLimite'))));

  if (!sit.completo) {
    const faltam = sit.missoes.filter(m => !sit.feitas.includes(m)).map(m => tx(m.titulo)).join(', ');
    const prox = sit.missoes.find(m => !sit.feitas.includes(m));
    corpo.append(h('div', { class: 'cert-caixa nao-imprimir' },
      h('p', {}, t('certFaltam', { x: faltam })),
      h('a', { class: 'btn', href: `#/missao/${prox.id}` }, t('certContinuar'), ic('seta')),
      h('p', { class: 'small' }, t('certAviso'))));
    return;
  }

  if (!Conta.usuario()) {
    corpo.append(h('div', { class: 'cert-caixa nao-imprimir' },
      h('p', {}, t('certEntrarTx')),
      h('button', { class: 'btn', onclick: () => Conta.abrirConta() }, t('entrar')),
      h('p', { class: 'small' }, t('certAviso'))));
    return;
  }

  const mostrar = (cert, avisar) => {
    const area = h('div', { class: 'cert-emitido' },
      cartaoCertificado(cert),
      h('div', { class: 'acoes esq nao-imprimir' },
        h('button', { class: 'btn', onclick: () => window.print() }, t('certImprimir')),
        h('a', { class: 'btn alt', href: window.CodeFaunaCertificado.urlValidacao(cert.codigo) }, t('certAbrirValidador')),
        h('button', { class: 'btn fantasma mini', onclick: () => { E.estado().nomeCertificado = cert.nome; E.salvar(); formulario(true); } }, t('certCorrigirNome'))));
    limpar(corpo).append(area);
    if (avisar) anunciar(t('certPronto'));
  };

  const formulario = (corrigindo) => {
    const id = 'cert-nome';
    const nomeInicial = E.estado().nomeCertificado || Conta.nomeUsuario() || '';
    const campo = h('input', { id, type: 'text', autocomplete: 'name', maxlength: 80, value: nomeInicial, 'aria-describedby': 'cert-nome-ajuda cert-erro' });
    const erro = h('p', { id: 'cert-erro', class: 'cert-erro', role: 'alert' });
    const botao = h('button', { class: 'btn', type: 'submit' }, t('certEmitir'));
    const form = h('form', { class: 'cert-caixa cert-form nao-imprimir', onsubmit: async ev => {
      ev.preventDefault();
      const nome = campo.value.trim().replace(/\s+/g, ' ');
      erro.textContent = '';
      if (nome.length < 2 || nome.length > 80) { erro.textContent = t('certErroNome'); campo.focus(); return; }
      botao.disabled = true; botao.textContent = t('certEmitindo');
      try {
        await carregarHub();
        await Conta.sincronizar(); // o banco lê o progresso salvo na conta
        const cert = await window.CodeFaunaCertificado.emitir(Conta.cliente(), JOGO, nome);
        E.estado().nomeCertificado = cert.nome; E.salvar();
        mostrar(cert, true);
      } catch (e) {
        botao.disabled = false; botao.textContent = t('certEmitir');
        if (e.motivo === 'nome_invalido') erro.textContent = t('certErroNome');
        else if (e.motivo === 'curso_incompleto') erro.textContent = t('certErroIncompleto', { a: e.feitos ?? '?', b: e.minimo ?? sit.missoes.length });
        else if (e.motivo === 'precisa_entrar') { erro.textContent = t('certEntrarTx'); aoMudarConta?.(); }
        else erro.textContent = e.texto || t('certErroRede');
      }
    } },
      h('label', { for: id }, t('certNome')),
      h('p', { id: 'cert-nome-ajuda', class: 'small' }, t('certNomeAjuda')),
      campo, erro, h('div', { class: 'acoes esq' }, botao));
    limpar(corpo).append(form);
    if (corrigindo) campo.focus();
  };

  // Já emitido antes? Mostra direto, sem pedir o nome de novo.
  formulario(false);
  carregarHub()
    .then(() => window.CodeFaunaCertificado.meus(Conta.cliente()))
    .then(lista => {
      const meu = lista.find(c => c.jogo === JOGO);
      if (!meu || !corpo.isConnected || corpo.querySelector('.certificado')) return;
      // meus() não traz o nome do curso; emitir de novo com o mesmo nome devolve o mesmo código completo.
      return window.CodeFaunaCertificado.emitir(Conta.cliente(), JOGO, meu.nome).then(c => corpo.isConnected && mostrar(c, false));
    })
    .catch(() => { /* sem certificado anterior ou sem rede: fica o formulário */ });
}
