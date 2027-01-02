// Deixa o Morpho.ux jogável sem internet depois da primeira visita.
// Arquivos do jogo: rede primeiro (para as atualizações chegarem), cópia guardada se estiver offline.
// As fontes ficam no próprio repositório (fontes/), então tudo vem da mesma origem.
const VERSAO = 'morpho-ux-v25';
const BASICO = [
  "./",
  "index.html",
  "css/estudio.css",
  "css/paginas.css",
  "css/atelier.css",
  "js/app.js",
  "js/cuidados.js",
  "js/i18n.js",
  "js/estado.js",
  "js/espera.js",
  "js/ui.js",
  "js/voz.js",
  "js/ordem.js",
  "js/logica.js",
  "js/motor.js",
  "js/maquetes.js",
  "js/missoes/index.js",
  "js/missoes/classificar.js",
  "js/missoes/telas.js",
  "js/missoes/evidencia.js",
  "js/missoes/contraste.js",
  "js/missoes/sinais.js",
  "js/missoes/foco.js",
  "js/missoes/arvore.js",
  "js/missoes/estrutura.js",
  "js/missoes/wireframe.js",
  "js/missoes/conceitos.js",
  "js/missoes/estados.js",
  "js/missoes/fluxo.js",
  "js/missoes/metricas.js",
  "js/missoes/ordenar.js",
  "js/missoes/rubrica.js",
  "js/conta.js",
  "js/certificado.js",
  "js/atelier.js",
  "conteudo/modulos.json",
  "conteudo/personagens.json",
  "conteudo/biblioteca.json",
  "conteudo/missoes/first-look.json",
  "conteudo/missoes/onde-esta-meu-jogo.json",
  "conteudo/missoes/duas-entradas.json",
  "conteudo/missoes/informacao-invisivel.json",
  "conteudo/missoes/inscricao-que-ninguem-termina.json",
  "conteudo/missoes/perguntas-que-nao-empurram.json",
  "conteudo/missoes/da-tela-grande-para-o-bolso.json",
  "conteudo/missoes/entrar-errar-e-voltar.json",
  "conteudo/missoes/um-botao-tres-jeitos.json",
  "conteudo/missoes/entrega-que-se-explica.json",
  "conteudo/missoes/o-painel-que-ninguem-entende.json",
  "conteudo/missoes/o-teste-que-contradiz.json",
  "conteudo/missoes/servico-para-todos.json",
  "manifest.webmanifest",
  "img/icone.svg",
  "img/icone-512.png",
  "img/abertura.svg",
  "img/atelier-jardim.svg",
  "img/morpho-rosto.svg",
  "img/luma.svg",
  "img/nilo.svg",
  "img/vera.svg",
  "fontes/plus-jakarta-sans-latin-wght-normal.woff2",
  "fontes/plus-jakarta-sans-latin-ext-wght-normal.woff2",
  "fontes/plus-jakarta-sans-latin-wght-italic.woff2",
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(BASICO)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(VERSAO).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
