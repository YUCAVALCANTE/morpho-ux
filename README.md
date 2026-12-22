# Morpho.ux

**Design interfaces. Test experiences.** Experiência grátis e open source da [Code Fauna](https://yucavalcante.com/code-fauna/) para aprender **UI, UX e design de produto introdutório** sem precisar programar, em português e inglês.

No Atelier Iris, um estúdio que atende serviços digitais com problemas reais de uso, você investiga necessidades, critica interfaces, testa protótipos e justifica cada decisão com evidências. A borboleta Morpho é a mentora: ela pergunta antes de responder, e sua metamorfose representa a solução que evolui por iterações.

*English below.*

## Uma experiência à parte das trilhas

O Morpho.ux faz parte das **Code Fauna Studio Experiences**: entra direto pelo catálogo, tem progressão própria e conclusão independente. Não é pré-requisito de nenhum outro jogo e nenhum outro jogo depende dele.

## Estado: versão 1.0

Os 12 módulos do GDD, em quatro atos (Discover, Define, Develop, Deliver), estão jogáveis, cada um com uma missão, e o módulo 12 traz também o projeto final. Todas têm participantes e dados simulados, pistas em três níveis, uma etapa de transferência e o portfólio:

| Módulo | Missão | O que se aprende |
|---|---|---|
| 01 · First Look | Bonita não é o mesmo que fácil | UI x UX, usabilidade, utilidade, acessibilidade, contexto de uso; diagnosticar duas telas de agendamento e ler o resultado de um teste |
| 02 · Listen | Perguntas que não empurram | pesquisa com usuários: perguntas neutras, observação x interpretação, limites da amostra e consentimento |
| 03 · Map | Uma inscrição que ninguém termina | síntese por afinidade, jornada do usuário, origem das hipóteses e declaração do problema sem a solução |
| 04 · Structure | Onde está o meu jogo? | arquitetura da informação, teste de árvore interativo, card sorting e rótulos claros |
| 05 · Sketch | Duas portas de entrada | hierarquia e Gestalt; dois wireframes de baixa fidelidade comparados pelo objetivo, não pela estética |
| 06 · Visual Language | Da tela grande para o bolso | responsividade sem perder ações, escala tipográfica, espaçamento e reflow |
| 07 · Components | Um botão, três jeitos | design system, tokens, variantes e estados (normal, foco, erro, desabilitado, carregando), com exceções justificadas |
| 08 · Interact | Entrar, errar e voltar | protótipo clicável com completar, cancelar e recuperar; mensagens acionáveis e prevenção de erros |
| 09 · Include | A informação invisível | contraste (WCAG 2.2 AA, calculado de verdade), informação além da cor, ordem e visibilidade do foco; checagem parcial x conformidade |
| 10 · Critique | O painel que ninguém entende | avaliação heurística, severidade e dupla contagem |
| 11 · Test | O teste que contradiz a hipótese | taxa de conclusão, erros recuperáveis, limites da amostra e próxima hipótese testável |
| 12 · Deliver | A entrega que se explica | rastreabilidade, handoff, critérios de aceitação verificáveis e riscos |
| 12 · Deliver | Projeto final: Serviço para todos | os 12 entregáveis, a rubrica de 5 dimensões (meta de 75% e nenhuma barreira crítica) e um roteiro para fazer o seu projeto fora do jogo |

## Como se joga

- **Começa do zero.** Toda missão abre com "Antes de começar": os termos da primeira prática explicados em linguagem simples, com exemplo do dia a dia; os outros aparecem como "Termo novo" na hora em que são usados, e todos ficam em "Rever os termos".
- **Pode parar quando quiser.** O progresso dentro da missão fica salvo a cada etapa e a Morpho oferece continuar de onde parou.
- **Conta opcional e certificado.** Sem conta, tudo funciona e o progresso fica no navegador. Com a conta da Code Fauna (Google, GitHub ou Microsoft), o progresso vai para a nuvem e, ao concluir as missões, você emite um certificado com código e QR code, que qualquer pessoa confere em [yucavalcante.com/code-fauna/validar/](https://yucavalcante.com/code-fauna/validar/). Detalhes em [docs/certificado.md](docs/certificado.md).
- **Modos do GDD em cada etapa:** Learn, Studio, Critique, Lab e Portfolio.
- **Primeiro olhar, depois evidência.** Você registra um palpite antes de ver os dados e compara depois.
- **O feedback separa regras verificáveis** (contraste, rótulos, foco) **de julgamentos de contexto** (clareza, adequação de um fluxo).
- **Pistas em 3 níveis:** pergunta orientadora, exemplo parcial e demonstração completa. A demonstração não conta como domínio; a transferência confirma depois.
- **Rubrica de 0 a 3 por missão:** inicial, adequado, transferível. XP celebra atividade e não libera nada.
- **Portfólio** com palpites, decisões e limites de cada projeto, exportável em Markdown.
- Sem conta, sem vidas, sem cronômetro, sem ranking de beleza. O progresso fica no seu navegador.
- Acessível: teclado em tudo (marcar partes de uma tela, abrir o menu de um teste de árvore, montar wireframes, ordenar jornadas, marcar estados de componentes, ligar telas de um protótipo, reordenar o foco, escolher cores), descrição em texto para cada maquete, texto maior, alto contraste, movimento reduzido, nada depende só de cor ou som. Meta WCAG 2.2 AA, ainda sem auditoria ([docs/acessibilidade.md](docs/acessibilidade.md)).
- Funciona offline depois da primeira visita.

## Rodar localmente

```bash
python3 -m http.server
# abra http://localhost:8000
```

Testes:

```bash
python testes/verificar_conteudo.py
node --test testes/logica.test.mjs
```

## Documentação

- [Arquitetura](docs/arquitetura.md) · [Modelo de missão](docs/modelo-de-missao.md) · [Acessibilidade](docs/acessibilidade.md) · [Decisões](docs/decisoes.md)
- O GDD e o documento mestre da Code Fauna ficam no [hub da coleção](https://github.com/YUCAVALCANTE/code-fauna).

## Licença

- Código: [AGPL-3.0](LICENSE). Pode estudar, modificar e redistribuir, mas quem publicar uma cópia ou versão modificada, mesmo só hospedando num site, precisa manter o código aberto sob a mesma licença.
- Conteúdo (`conteudo/`) e arte original (`img/`): [CC BY-NC-SA 4.0](conteudo/LICENSE). Use em aulas e projetos sem fins lucrativos, citando a fonte. Uso comercial não é permitido.
- Fonte Plus Jakarta Sans (`fontes/`): [SIL Open Font License](fontes/OFL.txt).
- Nomes e logos da Code Fauna e do Morpho.ux: [política de marca](https://github.com/YUCAVALCANTE/code-fauna/blob/main/MARCA.md), conforme a [decisão 0009](https://github.com/YUCAVALCANTE/code-fauna/blob/main/decisoes/0009-licencas-da-colecao.md).

O jogo não é uma certificação profissional. As referências do currículo (Double Diamond do Design Council, heurísticas da Nielsen Norman Group, WCAG 2.2 do W3C) não implicam associação nem endosso.

---

## English

**Morpho.ux** is a free, open-source Code Fauna experience for learning UI, UX and introductory product design without coding, in Portuguese and English. At Atelier Iris, guided by Morpho the blue butterfly, you investigate needs, critique interfaces, test prototypes and justify every decision with evidence. It is a standalone *Studio Experience*, separate from the main Code Fauna tracks.

This is **version 1.0**: all 12 modules are playable, one mission each, plus the final project "A service for everyone" with its rubric. Every mission has three-level hints, a transfer step and a portfolio. No account, no lives, no timer; progress stays in your browser. Fully keyboard-accessible, every mock-up has a text description, and nothing depends on colour or sound alone.

Run locally with `python3 -m http.server`. Code is AGPL-3.0; content and original art are CC BY-NC-SA 4.0; the font is under the SIL OFL.
