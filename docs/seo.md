# Como o Morpho.ux aparece na busca

Objetivo: quem procura "curso de UI UX grátis" (ou "diferença entre UI e UX", "como fazer wireframe",
"acessibilidade digital", "arquitetura da informação") encontrar o Morpho.ux direto, sem precisar
conhecer a Code Fauna. Segue o padrão de `docs/seo-dos-jogos.md` do repositório code-fauna.

## O que existe

- `index.html`: título e descrição com a busca principal, imagem de compartilhamento (`img/og.png`,
  1200x630), dados estruturados do tipo `Course` (gratuito, nível iniciante, os 12 módulos) e um resumo
  do curso em texto de verdade dentro de `#app`. Esse resumo aparece até o JavaScript abrir o jogo,
  que troca o conteúdo; quem está sem JavaScript continua lendo o resumo.
- `modulos/<endereco>/`: uma página estática por missão jogável, com os termos explicados, as etapas
  e o botão "Jogar este módulo" (`#/missao/<id>`). Cada uma mira uma busca: diferença entre UI e UX,
  arquitetura da informação, wireframe e acessibilidade digital.
- O título da aba no jogo também usa a busca principal (`js/app.js`).

## Como manter

- O resumo e as páginas são gerados de `conteudo/` por `python3 ferramentas/gerar_seo.py`.
  Rode depois de mudar título, resumo, duração ou termos de uma missão. O CI roda
  `python3 ferramentas/gerar_seo.py --conferir` e falha se estiverem desatualizados.
- Missão nova jogável: acrescente o endereço e o título de busca em `PAGINAS` no gerador
  (o script avisa se faltar), rode o gerador e peça para incluir a nova URL no `sitemap.xml`
  do repositório do site (yucavalcante.github.io). `python3 ferramentas/gerar_seo.py --urls`
  lista todas as URLs.
- Imagem de compartilhamento: `node ferramentas/gerar_og.mjs` (Playwright) a partir de
  `ferramentas/og.html`.
