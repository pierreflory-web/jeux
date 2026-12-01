-- Boîte à idées : les joueurs envoient une idée, seul Feather les lit (Coin de Feather → 💡 Idées)
-- À exécuter une seule fois dans Supabase : SQL Editor → New query → coller → Run

create table if not exists public.idees (
  id uuid primary key default gen_random_uuid(),
  pseudo text not null,
  texte text not null,
  lu boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.idees enable row level security;
create policy "lecture publique"      on public.idees for select using (true);
create policy "creation publique"     on public.idees for insert with check (true);
create policy "modification publique" on public.idees for update using (true) with check (true);
-- la suppression reste fermée
