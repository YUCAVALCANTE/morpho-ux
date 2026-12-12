# Acessibilidade

Meta do GDD: WCAG 2.2 AA, e "a interface do próprio jogo deve ser um exemplo de design inclusivo". **Conformidade só poderá ser afirmada depois de uma auditoria**; esta página lista o que foi construído e o que ainda falta verificar. (É exatamente a distinção que a missão do módulo 09 ensina.)

## O que já está no protótipo

- **Teclado em tudo, nada de arrastar.** Marcar partes de uma tela é um botão alternável por parte; reordenar o foco e montar wireframes usa botões "mover para cima/baixo" e um grupo de rádio para o tamanho; o teste de árvore usa botões com `aria-expanded`; o card sorting usa um `select` nativo por cartão; escolher cores é um grupo de rádio com setas.
- **Foco gerenciado.** Ao trocar de tela ou etapa, o foco vai para o título; ao concluir, para o botão de seguir; ao reordenar, permanece no item movido. Link "Pular para o conteúdo".
- **Leitores de tela.** Região viva anuncia falas, feedback e mudanças (posição na ordem, razão de contraste). Botões usam `aria-pressed`, chaves usam `role="switch"`, a trilha de etapas usa `aria-current`.
- **Toda maquete tem descrição em texto** ("Descrição em texto" abaixo de cada tela), para quem não enxerga a tela comparar as duas também. Na marcação, cada parte é um botão com nome.
- **Nada depende só de cor ou som.** Acertos e erros têm título em texto e borda; a razão de contraste tem selo com símbolo e texto; os sons vêm desligados.
- **Ajustes:** texto normal, maior ou grande; alto contraste; reduzir movimento (também segue `prefers-reduced-motion`; o piscar demonstrativo do módulo 09 some); efeitos sonoros.
- **Telas pequenas.** Bancada e lateral se empilham; alvos de toque com pelo menos 40 px.

## Contraste da interface

Medido com a mesma função do jogo (`js/logica.js`). O ciano do GDD (#18A6C5, 2,7:1 no marfim) é só acento; texto em ciano usa uma versão escurecida.

| Par | Razão |
|---|---|
| Texto principal #18304E sobre marfim #FAF9F5 | 12,68:1 |
| Texto secundário #4F5D72 sobre marfim | 6,34:1 |
| Índigo #5145A8 (links, rótulos) sobre marfim | 7,20:1 |
| Branco sobre botão índigo | 7,59:1 |
| Ciano escurecido #0B6378 sobre marfim | 6,49:1 |
| Verde de acerto #1F7A4D sobre #DDF1E6 | 4,50:1 |
| Vermelho de erro #B42318 sobre #FBE3E0 | 5,37:1 |

## Exceção deliberada

A **tela A** do módulo 01 e o painel inicial do módulo 09 têm contraste baixo, ícones sem nome e campos sem rótulo **de propósito**: são os problemas que o jogador precisa encontrar. Elas ficam dentro de uma moldura identificada como maquete, têm descrição em texto completa e nunca carregam informação necessária para jogar.

## Ainda a verificar

- Auditoria completa com leitores de tela (NVDA, VoiceOver, TalkBack).
- Contraste em todos os estados, inclusive no modo alto contraste.
- Ampliação de 200% e 400% e reflow em 320 px.
- Teste com pessoas com deficiência, com consentimento e remuneração quando apropriado, como pede o GDD.
