# Conta opcional e certificado

Segue o padrão da Code Fauna em `docs/certificados.md` do repositório code-fauna.

## Conta

- `js/conta.js` (base: Sepia.lab). Mesma conta e mesmo projeto Supabase dos outros jogos; quem já entrou
  em outro jogo do domínio chega conectado.
- A biblioteca do Supabase (`js/vendor/supabase.js`) só carrega quando a pessoa abre "Entrar" ou já tem
  sessão. Quem nunca entra não faz nenhuma requisição para fora.
- Vai para a nuvem só o progresso (`missoes`, `notas`, `xp`, `ultima`, `viuAbertura`), na tabela
  `progresso_ux`. Idioma e ajustes ficam no navegador. Ao entrar, o progresso local e o da conta se juntam
  sem perder etapas (`juntarProgresso` em `js/estado.js`, com teste).
- A chave no código é a publishable, feita para o navegador. Quem protege os dados são as regras do banco
  (`supabase/esquema.sql`): cada pessoa só lê e grava a própria linha.

## Certificado

- Tela `#/certificado` (`js/certificado.js`), com atalhos no portfólio, no estúdio (quando tudo está feito)
  e no menu da conta.
- Sem conta ou sem concluir, mostra o que falta e o convite para entrar. Nada de certificado sem código.
- Logado e com as missões concluídas: a pessoa confirma o nome e o jogo chama `emitir_certificado('ux', nome)`.
  O banco confere as missões com `concluida = true` salvas na conta e devolve o código `CF-MUX-XXXX-XXXX`.
  Emitir de novo devolve o mesmo código. O QR leva ao validador do hub.
- Carga horária: vem de `CodeFaunaCertificado.cargaHoraria('ux')`, definida no hub (hoje 3 horas), e sai impressa no certificado.
- Impressão: "Imprimir ou salvar em PDF" imprime só o certificado, em A4 deitado.
- O ajudante e o gerador de QR vêm do hub, na mesma origem: `/code-fauna/js/certificado.js` e
  `/code-fauna/js/vendor/qrcode.js`.

## Quando uma missão nova for lançada

Suba o mínimo em `supabase/esquema.sql` (e rode no SQL Editor). O teste
"certificado: o mínimo no banco é o número de missões jogáveis" falha até isso ser feito.

## Configuração no Supabase (uma vez)

1. Rodar `supabase/esquema.sql` (depois do `certificados.sql` do hub), ou o `code-fauna-tudo.sql` do hub atualizado.
2. Em Authentication, URL Configuration, acrescentar a Redirect URL `https://yucavalcante.com/morpho-ux/**`.
