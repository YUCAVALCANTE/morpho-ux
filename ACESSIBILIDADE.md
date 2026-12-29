# Acessibilidade do Morpho.ux

Este arquivo registra o que já foi conferido, o que foi corrigido e o que ainda falta. Ele **não é uma declaração de conformidade** com a WCAG: é o registro de uma auditoria automática e de conferências à mão, no mesmo padrão do Silk.web.

## Auditoria automática de 13/12/2026

**Como foi feita:** axe-core 4.14 no Chromium (Playwright), com as regras WCAG 2.0, 2.1 e 2.2 A/AA e as boas práticas do axe. Rodou em três tamanhos: computador (1280 × 900), celular emulado (iPhone 13) e tela estreita de 320 px. Além do axe, o teste confere a rolagem horizontal (reflow, WCAG 1.4.10) e os alvos de toque menores que 24 px (WCAG 2.5.8; links no meio do texto são exceção). O script está em `testes/acessibilidade.mjs` e roda no GitHub a cada envio e a cada pull request (job "acessibilidade"). O teste roda sem rede externa (sem Supabase e sem CDN), como quem joga sem conta.

**Telas auditadas:** abertura (primeira visita), estúdio, módulo ainda não jogável, portfólio, biblioteca, sobre, certificado, as missões jogáveis (abertura e uma etapa de cada; a lista no teste cresce com as missões), estúdio em inglês e uma página de módulo (`modulos/wireframe/`). O Morpho.ux é uma experiência Studio, com formato próprio; a auditoria segue o formato dele.

### O que foi encontrado e corrigido

Antes das correções: 3 apontamentos somando as telas e os três tamanhos.

| Problema | Critério | Correção |
|---|---|---|
| Nas páginas de módulo, o link "Curso de UI e UX grátis" da trilha de navegação tinha menos de 24 px de altura | 2.5.8 | Altura mínima de 24 px (`css/paginas.css`). |

**Resultado depois das correções:** 0 problemas em todas as telas, nos três tamanhos.

### Conferido à mão

- Teclado: as missões usam botões e campos nativos, com foco visível; não há arrastar.
- Movimento: as animações respeitam "reduzir movimento" do sistema.
- Contraste: a paleta foi pensada para passar do AA sem alto contraste agressivo (ciano #18A6C5 só como acento; texto ciano em #0B6E85).
- Som: liga e desliga no topo.

## O que ainda falta

1. Leitor de tela de verdade (NVDA, VoiceOver, TalkBack), principalmente as maquetes das missões.
2. Teste com pessoas, incluindo quem usa só teclado ou ampliação de tela.
3. Celular real: o teste usa emulação.

## Como rodar

```
python -m http.server 8000
npm i --no-save playwright axe-core
node testes/acessibilidade.mjs http://localhost:8000/
```
