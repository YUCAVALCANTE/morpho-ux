# Arquitetura

O Morpho.ux é um site estático: HTML, CSS e JavaScript puro em módulos, sem etapa de build, sem dependências e sem servidor. Pensado para o GitHub Pages em `yucavalcante.com/morpho-ux/`, como o Coral.py, o Silk.web e o Sepia.lab.

## Por que assim

- **Mesma base da coleção.** O motor de missão vem do Sepia.lab (o jogo mais recente da Code Fauna), adaptado: a mesma estrutura de etapas, pistas em três níveis, transferência e registro final, o que mantém a manutenção parecida entre os jogos.
- **Sem código para o jogador.** O GDD diz que o Morpho.ux não exige programar. Não há execução de código nem editor; as interações são escolhas, marcações, reordenações e ajustes ao vivo.
- **Sem conta.** O progresso fica no `localStorage`. O GDD pede explicitamente que o Morpho.ux não imponha integração de contas, XP ou certificação com os outros jogos.
- **Maquetes em HTML, não em imagem.** As telas analisadas são montadas em HTML (`js/maquetes.js`) para que possam ser marcadas por teclado, lidas por leitor de tela (cada uma tem descrição em texto) e alteradas ao vivo (contraste, sinais, foco).

## Estrutura

```
index.html                 página única; carrega js/app.js
css/estudio.css            todo o visual (paleta do GDD, alto contraste, texto maior, movimento reduzido) e o das maquetes
js/app.js                  entrada: carrega o conteúdo, aplica ajustes, troca de tela pelo endereço (#/estudio, #/missao/<id>…)
js/i18n.js                 textos fixos da interface em PT e EN; tx() lê textos {pt, en} do conteúdo
js/estado.js               progresso e ajustes no localStorage, com versão; rubrica de 0 a 3
js/ui.js                   peças de tela: h(), ícones, retratos, falas, escolha acessível, tabela
js/logica.js               regras de avaliação puras, testadas no Node (contraste WCAG, marcação, sinais, foco)
js/motor.js                o fluxo de uma missão: abertura → etapas → transferência → portfólio → resultado
js/maquetes.js             as interfaces analisadas: telas de agendamento A e B, campo com erro, painel da Cozinha Ipê
js/missoes/*.js            um arquivo por tipo de etapa (classificar, telas, evidencia, contraste, sinais, foco)
conteudo/modulos.json      os 12 módulos e 4 atos do GDD, e a ordem sugerida das missões
conteudo/missoes/*.json    texto, dados, pistas e respostas de cada missão
conteudo/biblioteca.json   conceitos com definição e exemplo
conteudo/personagens.json  Morpho, Luma, Nilo e Vera
testes/                    verificação do conteúdo (Python) e das regras (node --test)
sw.js                      funciona offline depois da primeira visita
```

## Fluxo de uma missão

`motor.js` monta a tela (bancada à esquerda; pergunta do brief, pistas e registro de ações na lateral) e, para cada etapa, chama `TIPOS[etapa.tipo].etapa(ctx, etapa)`. Diferente do Sepia.lab, o tipo é definido **por etapa**, porque uma mesma missão mistura modos (Learn, Studio, Critique, Lab). O tipo só desenha a bancada e chama:

- `ctx.concluir(texto)` quando a etapa é resolvida (registra, dá XP, mostra o botão de seguir);
- `ctx.retorno(tipo, titulo, texto)` para feedback (`ok`, `quase`, `nao`, `info`);
- `ctx.erro(texto)` para registrar um erro (o resultado mostra "o erro que mais ensinou");
- `ctx.previsao(texto)` para guardar um palpite no portfólio;
- `ctx.pistas(lista, aoDemonstrar)` para ligar a demonstração completa à bancada;
- `ctx.memoria` para passar escolhas de uma etapa à seguinte (ex.: a cor de texto escolhida no contraste reaparece no painel das etapas seguintes).

## Progresso e níveis

A rubrica do GDD (cap. 09) vai de 0 a 3: ausente, inicial, adequado, transferível.

| Nível | Quando |
|---|---|
| 1 · Inicial | concluiu as etapas, mas usou alguma demonstração completa |
| 2 · Adequado | concluiu as etapas sem demonstração |
| 3 · Transferível | e resolveu a transferência sem demonstração e registrou a decisão no portfólio |

XP: 10 por etapa, 20 pela transferência, 10 pelo portfólio, só na primeira vez. XP não libera nada e não certifica domínio.

## Testes

- `python testes/verificar_conteudo.py`: estrutura, 12 módulos em 4 atos, as duas línguas em todo texto, 3 pistas por etapa, tipos existentes, uma resposta certa por grupo, personagens e conceitos existentes e lista offline do `sw.js`.
- `node --test testes/logica.test.mjs`: a fórmula de contraste da WCAG, as regras de avaliação e a solubilidade de cada missão (as demonstrações resolvem, marcar tudo não passa, a cor inicial não passa, os números citados nos textos batem com o cálculo e as tabelas).
- Os dois rodam no GitHub Actions a cada envio (`.github/workflows/testes.yml`).

Para jogar localmente: `python3 -m http.server` na raiz e abrir `http://localhost:8000` (módulos ES não abrem por `file://`).
