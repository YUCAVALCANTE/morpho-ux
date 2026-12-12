# Como contribuir

Obrigado por querer ajudar! *English summary at the end.*

## Achou um erro numa missão?

Abra uma [issue](https://github.com/YUCAVALCANTE/morpho-ux/issues) dizendo a missão, a etapa, o que aconteceu e o que você esperava.

## Mudar ou criar conteúdo

Cada missão é um JSON em `conteudo/missoes/`, e todo texto tem as duas línguas: `{ "pt": "…", "en": "…" }`. O formato completo está em [docs/modelo-de-missao.md](docs/modelo-de-missao.md). Antes de enviar:

```bash
python testes/verificar_conteudo.py
node --test testes/logica.test.mjs
```

Regras que valem para todo conteúdo:

- Participantes, relatos e dados simulados sempre identificados como tal. Personagens do Atelier não substituem testes com pessoas reais.
- Nada de vidas, cronômetro, ranking de beleza ou punição por pedir ajuda.
- O feedback separa regras verificáveis de julgamentos de contexto, e sinaliza incerteza quando faltam dados. Alternativas bem justificadas podem receber o mesmo reconhecimento.
- Nenhuma maquete imita marcas ou interfaces proprietárias.
- Português e inglês equivalentes, inclusive no vocabulário técnico.

## Traduções e acessibilidade

Correções de tradução e relatos de barreiras de acessibilidade são muito bem-vindos.

## Licença das contribuições

Ao contribuir, você concorda que o código entra sob a licença AGPL-3.0 e o conteúdo e a arte sob CC BY-NC-SA 4.0, como o resto do projeto.

---

**English:** open an issue for mistakes. Missions are JSON files in `conteudo/missoes/`, every text has `pt` and `en`. Run the two test commands above before opening a pull request.
