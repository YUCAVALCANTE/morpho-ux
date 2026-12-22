# Modelo de missão

O GDD (cap. 04) define o ciclo de uma missão: receber um brief → analisar evidências → definir objetivo → explorar alternativas → prototipar → testar → interpretar → revisar → registrar a decisão. Cada missão é um JSON em `conteudo/missoes/<id>.json`.

## Campos comuns

```json
{
  "id": "first-look",                    // igual ao nome do arquivo; nunca mude depois de publicado
  "modulo": 1,                           // número do módulo em modulos.json
  "titulo": { "pt": "…", "en": "…" },
  "resumo": { "pt": "…", "en": "…" },
  "duracao": 10,                         // minutos estimados
  "conceitos": ["ui", "ux"],             // ids da biblioteca
  "simulado": true,                      // mostra o selo "Dados simulados"
  "abertura": [{ "quem": "morpho", "texto": {} }],
  "pergunta": {},                        // a pergunta do brief, fixa na lateral
  "etapas": [ { "id": "…", "tipo": "…", "modo": "learn|studio|critique|lab", "titulo": {}, "instrucao": {}, "pistas": [{}, {}, {}], "concluido": {}, "...": "campos do tipo" } ],
  "transferencia": { "id": "transferencia", "tipo": "…", "fala": { "quem": "…", "texto": {} }, "...": "como uma etapa" },
  "portfolio": { "pergunta": {}, "opcoes": [{ "texto": {}, "ok": true, "fb": {} }], "limites": {} },
  "fecho": { "quem": "morpho", "texto": {} }
}
```

Opções de escolha: `{ "texto": {}, "ok": true|false, "fb": {}, "parcial": true }`. `parcial` mostra "Quase" em vez de "Ainda não". Cada grupo tem exatamente uma opção certa (o teste confere). Qualquer etapa pode ter `fala` (um personagem apresenta a etapa).

## Tipos de etapa

| Tipo | Interação | Campos |
|---|---|---|
| `conceitos` | "Antes de começar": apresenta, um por vez, os termos da missão em linguagem simples, com exemplo do dia a dia e da missão. Sem pistas e sem resposta errada. É **obrigatória como primeira etapa** de toda missão; depois dela, cada etapa mostra "Rever os termos" | `cartoes[{termo, simples, diaADia, naMissao?}]`, `pistas: []` |
| `classificar` | cada frase recebe uma categoria (grupo de botões) | `categorias[{id, nome}]`, `itens[{texto, certo, fb}]` |
| `telas` com `acao: "prever"` | mostra maquetes lado a lado; o jogador registra um palpite (não há palpite errado) | `telas[]`, `opcoes[{id, texto, previsao}]` |
| `telas` com `acao: "marcar"` | o jogador marca as partes de uma maquete que atrapalham a tarefa | `tela`, `minimo`, `zonas[{id, nome, problema, natureza, fb}]` |
| `evidencia` | registros simulados, relatos e/ou maquete, e uma escolha de diagnóstico | `tabela{cabecalho, linhas}`, `relatos[{tela, texto}]`, `tela`, `pergunta`, `opcoes` |
| `contraste` | escolher a cor do texto até a razão mínima (calculada de verdade) | `fundo`, `inicial`, `alvo`, `cores[{hex, nome}]` |
| `sinais` | acrescentar informação além da cor, conferindo em tons de cinza | `opcoes[{id, nome}]`, `exige[]`, `proibe[]`, `fbs{semRotulo, soVibrante, piscar}` |
| `foco` | reordenar a sequência de Tab e ligar o contorno de foco | `elementos[{id, nome}]`, `inicial[]`, `certa[]` |
| `arvore` | teste de árvore: abrir as seções de um menu só com nomes e escolher onde a tarefa está; cada lugar visitado vira dado | `tarefa`, `alvo` (uma folha), `arvore[{id, nome, filhos}]`, `procuraram{id: n}`, `participantes`, `acharam` |
| `estrutura` | pôr cada cartão numa seção usando o resultado de um card sorting (ou agrupar relatos por afinidade, sem `votos`), com prévia | `grupos[{id, nome}]`, `itens[{id, nome, aceitos[], votos?, desc?, grupoVotado}]`, `fbItem`, `participantes?`, `rotuloLista?`, `rotuloEscolha?`, `rotuloPrevia?` |
| `wireframe` | montar uma tela em baixa fidelidade: blocos entram ou saem, sobem ou descem e têm tamanho P, M ou G | `persona{nome, objetivo}`, `blocos[{id, nome}]`, `inicial[]`, `solucao[]`, `regras{visiveis, ocultos, noTopo{ids, n}, grande, maxGrandes}`, `fbs{visivel:id, oculto:id, topo:id, grande:id, maxGrandes}`, `guardarComo`, `tela?` (maquete de partida), `rotuloTela?` |
| `ordenar` | pôr cartões em sequência com botões de subir e descer (jornada, prioridade, cadeia de decisão), com prévia em caminho; itens com o mesmo `nivel` podem trocar de lugar | `itens[{id, nome, nivel, desc?, fb}]`, `inicial[]`, `visual?` (`jornada` ou `cadeia`), `rotuloLista?`, `rotuloPrevia?` |
| `estados` | marcar, numa tabela de botões, os estados que cada componente precisa documentar, com prévia ao vivo; estados podem ser exigidos, opcionais ou não se aplicar | `estados[{id, nome, desc}]`, `componentes[{id, nome, estados{estado: exige\|opcional\|nao}, fbs{}}]`, `inicial{}`, `fbPadrao` |
| `fluxo` | protótipo clicável: escolher para onde leva cada ação de cada tela e testar no celular ao lado | `inicio`, `telas[{id, nome, desc, acoes[{id, nome, aceitos[], fb, inicial?}]}]` |
| `metricas` | calcular indicadores a partir de registros simulados, digitando cada número (aceita vírgula ou ponto) | `tabela`, `pergunta`, `campos[{id, rotulo, certo, tolerancia, sufixo?, dica, fb}]` |
| `rubrica` | avaliar um projeto com a rubrica de 0 a 3 por dimensão, com pesos e porcentagem ao vivo; aceita notas a até um nível da referência; `kit` oferece o roteiro do projeto final em Markdown | `niveis[4]`, `meta`, `dimensoes[{id, nome, peso, criterio, evidencia, referencia, fb}]`, `kit?{botao, titulo, intro, entregaveis[], fim}` |

Uma etapa `evidencia` pode ter `wireframes[{memoria}]` para mostrar, lado a lado, os wireframes que o jogador montou antes (guardados com `guardarComo`). Em `relatos`, o campo `tela` aceita texto simples ou `{pt, en}`.

`natureza` de uma zona é `regra` (verificável, como contraste ou rótulo) ou `contexto` (julgamento que depende da situação). O feedback mostra essa etiqueta, como pede o GDD.

## Criar uma missão nova

1. Escreva o JSON em `conteudo/missoes/` e acrescente o id em `missoes` do módulo, em `conteudo/modulos.json` (e em `ordemSugerida`).
2. Se a interação já existe, use um `tipo` existente. Se não, crie `js/missoes/<tipo>.js` exportando `etapa(ctx, def)` e registre em `js/missoes/index.js`. Uma maquete nova vai em `js/maquetes.js`, sempre com descrição em texto.
3. Regras de avaliação novas vão em `js/logica.js`, com teste em `testes/logica.test.mjs`.
4. Acrescente os arquivos novos à lista `BASICO` do `sw.js`.
5. Rode `python testes/verificar_conteudo.py` e `node --test testes/logica.test.mjs`.

## Regras de conteúdo (do GDD)

- Participantes, relatos e dados de teste são simulados e sempre identificados. As opiniões de Luma, Nilo e Vera não substituem testes com usuários reais.
- Não há vidas, cronômetro obrigatório nem ranking de beleza. O erro é parte do processo.
- O jogo não recompensa a tela mais bonita nem a regra pronta ("menos passos é sempre melhor"); recompensa a decisão que as evidências sustentam, com seus limites.
- Quando não há dados suficientes, o feedback sinaliza a incerteza.
- Simulações de deficiência (como ver em tons de cinza) ajudam a encontrar problemas, mas não representam a vivência de pessoas reais.
- Nenhuma maquete reproduz marcas ou interfaces proprietárias.
