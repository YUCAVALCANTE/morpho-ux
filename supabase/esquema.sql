-- =====================================================================
-- Morpho.ux · conta opcional e certificado (projeto Supabase único da Code Fauna)
-- Pode rodar mais de uma vez. Precisa do supabase/certificados.sql do hub (code-fauna)
-- rodado antes, porque usa a tabela certificado_cursos.
-- Também entra no code-fauna-tudo.sql do hub.
-- =====================================================================

-- ---------- 1. Progresso de quem entra (cada pessoa só lê e grava a própria linha) ----------
create table if not exists public.progresso_ux (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  dados      jsonb not null default '{}'::jsonb,
  atualizado timestamptz not null default now()
);
-- limite de tamanho: o progresso das missões, com notas e retomada, cabe com folga em 200 KB
alter table public.progresso_ux drop constraint if exists progresso_ux_tamanho;
alter table public.progresso_ux add constraint progresso_ux_tamanho check (pg_column_size(dados) < 200000);

grant select, insert, update, delete on public.progresso_ux to authenticated;
alter table public.progresso_ux enable row level security;

drop policy if exists "ler o proprio progresso" on public.progresso_ux;
create policy "ler o proprio progresso" on public.progresso_ux
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "criar o proprio progresso" on public.progresso_ux;
create policy "criar o proprio progresso" on public.progresso_ux
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "atualizar o proprio progresso" on public.progresso_ux;
create policy "atualizar o proprio progresso" on public.progresso_ux
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "apagar o proprio progresso" on public.progresso_ux;
create policy "apagar o proprio progresso" on public.progresso_ux
  for delete to authenticated using (auth.uid() = user_id);

-- ---------- 2. Regra do certificado ----------
-- Conta as missões com concluida = true em dados.missoes. O mínimo é o número de missões
-- jogáveis (hoje 4). Quando uma missão nova for lançada, suba o mínimo na mesma entrega
-- (o teste testes/logica.test.mjs confere se este número bate com o conteúdo).
insert into public.certificado_cursos (jogo, sigla, curso_pt, curso_en, tabela, chave, campo_ok, minimo) values
  ('ux', 'MUX', 'Morpho.ux · UI e UX do zero', 'Morpho.ux · UI and UX from scratch', 'progresso_ux', 'missoes', 'concluida', 13)
on conflict (jogo) do update set sigla = excluded.sigla, curso_pt = excluded.curso_pt, curso_en = excluded.curso_en,
  tabela = excluded.tabela, chave = excluded.chave, campo_ok = excluded.campo_ok, minimo = excluded.minimo;
