# Decisões do protótipo

Registro do que o protótipo interpretou ou escolheu onde o GDD conceitual (v1.0, dezembro de 2026) deixa em aberto. Nada aqui altera o GDD; são propostas para revisão.

## 1. Módulos por ato

O GDD organiza 12 módulos em quatro atos internos, sem dizer quais módulos vão em cada ato. O protótipo usa:

| Ato | Módulos | Por quê |
|---|---|---|
| I · Discover | 01 First Look, 02 Listen | descobrir o problema e escutar usuários |
| II · Define | 03 Map, 04 Structure | síntese, definição do problema, arquitetura |
| III · Develop | 05 Sketch, 06 Visual Language, 07 Components, 08 Interact | explorar alternativas, prototipar, construir componentes |
| IV · Deliver | 09 Include, 10 Critique, 11 Test, 12 Deliver | validar, revisar e comunicar |

## 2. Quais missões entraram

O MVP do GDD fala em três laboratórios: diagnóstico de UX (módulo 1), arquitetura e wireframe (4–5) e acessibilidade/teste (9–11). O protótipo começa pelos dois que mais se apoiam em regras verificáveis e dados simulados: **01 First Look** e **09 Include** (baseado na Missão de referência B). Logo depois entrou o laboratório de arquitetura e wireframe: **04 Structure** ("Onde está o meu jogo?") e **05 Sketch** ("Duas portas de entrada"), com o mesmo cenário (a Ludoteca Ipê), para que a estrutura do módulo 04 vire a tela do módulo 05.

- **Teste de árvore e card sorting simulados.** O jogador procura de verdade no menu antigo antes de ver os dados; depois monta a estrutura nova a partir dos votos de 12 participantes simulados. Onde a pesquisa empata ("Jogos jogados recentemente"), mais de uma resposta é aceita, e o texto diz isso.
- **Editor de wireframe com componentes predefinidos, não um editor livre.** O GDD deixa o editor genérico fora do MVP. Aqui o jogador trabalha com 8 blocos fixos e só três decisões: entra ou sai da tela, posição e tamanho (P, M, G). A verificação usa regras ligadas ao objetivo da persona (o que precisa estar visível, no topo, em destaque, e no máximo um bloco grande), nunca a aparência. Tudo funciona com botões, sem arrastar.
- **Duas alternativas, nenhuma vencedora.** A etapa final compara os dois wireframes do próprio jogador e a resposta certa é que cada um serve um objetivo e os dois ainda precisam de teste, como pede o domínio do módulo 05 ("comparar pelo objetivo do usuário, não pela estética isolada").

A missão 01 também incorpora um pedaço da Missão de referência C (a diferença entre taxas não prova superioridade) na etapa de evidências, e da Missão A (menos passos nem sempre é melhor) na transferência.

## 3. Rubrica por missão

A rubrica de 0 a 3 do GDD (ausente, inicial, adequado, transferível) foi pensada para o projeto final. O protótipo a usa também por missão, com a regra descrita em [arquitetura.md](arquitetura.md).

## 4. Personagens e arte

A Morpho, o Atelier Iris e a paleta seguem o estudo visual aprovado pelo usuário em dezembro de 2026 (paleta suavizada, dentro do AA, sem alto contraste agressivo; fonte Plus Jakarta Sans, OFL, servida pelo próprio repositório). O GDD não define a aparência de Luma, Nilo e Vera; o protótipo propôs Luma como mariposa-lua, Nilo como libélula e Vera como vaga-lume, e o usuário aprovou essas espécies em dezembro de 2026. Se um retrato faltar, o jogo mostra um monograma na paleta.

## 5. Nomes das missões

Os títulos das missões ("Bonita não é o mesmo que fácil", "Onde está o meu jogo?", "Duas portas de entrada", "A informação invisível") são propostas do protótipo; os nomes dos módulos seguem o GDD, em inglês.

## 6. Ninguém começa sem saber o que é cada termo

Na primeira versão, as missões abriam pedindo para classificar frases em "UI", "usabilidade", "rotulagem", "proximidade" etc. sem ter explicado essas palavras: o jogo começava avançado demais para quem nunca estudou UX (observação do usuário em dezembro de 2026). Agora toda missão começa com a etapa **Antes de começar** (modo Learn): cada termo aparece sozinho, com uma definição em linguagem simples, um exemplo do dia a dia (comprar comida por app, supermercado, semáforo) e um exemplo da própria missão. Só depois vem a prática. Os termos continuam acessíveis em "Rever os termos" em todas as etapas seguintes.

O teste `todo termo cobrado no "classificar" foi explicado antes` e a checagem de conteúdo impedem que uma missão nova volte a cobrar um termo sem apresentá-lo.

## 7. Menos atrito para quem está começando (diagnóstico de dezembro de 2026)

Um diagnóstico do curso apontou três motivos de desistência. As correções foram estas:

- **Continuar de onde parou.** O progresso dentro da missão (a etapa e o que as etapas guardaram, como os wireframes montados) fica salvo a cada etapa. Ao voltar, a Morpho oferece "Continuar de onde parei" ou "Recomeçar a missão".
- **Menos leitura antes de agir.** "Antes de começar" mostra só os termos que a primeira prática cobra (de 3 a 6). Os outros aparecem como "Termo novo" na etapa em que são usados (campo `naEtapa` do cartão).
- **Durações honestas.** As durações foram recalculadas por leitura (200 palavras por minuto) mais interação. Um teste impede que a duração anunciada fique abaixo disso.
- **Hierarquia tipográfica.** O negrito, que ocupava de 24% a 47% do texto das telas, caiu para 6% a 19%: fica só em títulos, no botão principal e na seleção. Os rótulos em maiúsculas espaçadas viraram caixa normal, exceto os títulos das caixas laterais e os selos.

## 8. O Atelier Iris como lugar (redesenho de dez/2026)

A auditoria visual da Code Fauna reprovou as telas internas: só a abertura tinha identidade e o resto eram cartões brancos. Régua adotada: cada tela precisa parecer um lugar do estúdio, não um formulário.

- **Estúdio:** é o prédio do Atelier Iris (a mesma ilustração do estudo visual), com seis salas. Os módulos são estações dentro de cada sala: Recepção (01), Sala de pesquisa (02, 03), Sala de arquitetura (04), Oficina de protótipos (05, 12), Sala de interface (06, 07, 08) e Laboratório de testes (09, 10, 11). Os atos do Double Diamond continuam escritos em cada estação. Desde 22/12/2026 a pessoa entra nas salas pelo próprio prédio: cada sala é um botão, o desenho se aproxima e as missões aparecem presas na parede, sem repetir as salas em cartões embaixo. No celular o prédio vira uma torre de três andares.
- **Missão:** acontece numa prancheta. A folha fica presa por um clipe, ao lado há uma barra de ferramentas de designer (só desenho), a pergunta do brief vai num post-it, as pistas numa ficha e o registro num caderno. A janela da sala aparece no topo.
- **Progresso:** é mostrado como objetos de designer: amostras de cor por missão, fichas de cor na régua das etapas e alfinetes nas estações.
- **Morpho:** voa pela página e pousa na sala da próxima missão, no título da etapa e na faixa de cada tela. Comemora acertos, inclina a cabeça nos erros e festeja no resultado. É decorativa (`aria-hidden`), porque o retorno em texto continua sendo a fonte da informação. Com "reduzir movimento", fica parada.
- **Código e acessibilidade:** tudo está em `css/atelier.css` e `js/atelier.js`. Os recortes das salas saem do mesmo `img/atelier-iris.svg`. A auditoria de acessibilidade do CI continua sem problemas.

## 9. Os 12 módulos e o projeto final (versão 1.0, dez/2026)

Com o pedido do usuário para completar o GDD, os oito módulos que faltavam ganharam uma missão cada, e o projeto final entrou como segunda missão do módulo 12. Os casos se encadeiam para que a pessoa veja o mesmo problema evoluir:

| Módulo | Missão | Cenário |
|---|---|---|
| 02 · Listen | Perguntas que não empurram | Centro Cultural Aroeira: roteiro de entrevista, observação x interpretação, amostra e consentimento |
| 03 · Map | Uma inscrição que ninguém termina | Escola Aberta Jatobá (Missão de referência A): temas por afinidade, jornada, origem das hipóteses, problema sem solução |
| 06 · Visual Language | Da tela grande para o bolso | Aroeira: programação do computador para o celular, escala tipográfica e reflow a 320 px |
| 07 · Components | Um botão, três jeitos | Aroeira: inventário, tokens, variantes e estados (normal, foco, erro, desabilitado, carregando), com exceção justificada |
| 08 · Interact | Entrar, errar e voltar | Jatobá: protótipo clicável com completar, cancelar e recuperar; mensagens acionáveis; transferência para quem está sem e-mail (como pede a Missão A) |
| 10 · Critique | O painel que ninguém entende | Transporte Jacarandá: avaliação heurística, severidade e dupla contagem |
| 11 · Test | O teste que contradiz a hipótese | Jatobá (Missão de referência C): 8/10 x 9/10, erros recuperáveis, limite da amostra e próxima hipótese |
| 12 · Deliver | A entrega que se explica | Jatobá: rastreabilidade problema → evidência → decisão → protótipo → teste, critérios de aceitação e riscos |
| 12 · Deliver | Projeto final: Serviço para todos | os 12 entregáveis do GDD, a rubrica de 5 dimensões (20/20/25/25/10, meta de 75% e nenhuma barreira crítica) aplicada ao projeto da Iara, e o roteiro em Markdown para a pessoa fazer o seu fora do jogo |

Escolhas:

- **O projeto final não é avaliado pelo jogo.** O GDD pede rubrica e revisão humana em desafios abertos, "não um suposto avaliador infalível". Por isso a missão ensina a usar a rubrica num projeto fictício (aceitando até um nível de diferença da referência) e entrega o roteiro para o projeto real, que a pessoa faz no papel ou numa ferramenta de desenho.
- **Cinco tipos de interação novos**, todos por teclado: `ordenar`, `estados`, `fluxo`, `metricas` e `rubrica` (veja [modelo-de-missao.md](modelo-de-missao.md)).
- **Certificado:** o mínimo passou de 4 para 13 missões (todas as jogáveis), e a carga horária foi recalculada pela soma das durações (209 min ≈ 3 horas).
