-- Le vote du saloon : questions de vote lancées depuis le Coin de Feather
-- À exécuter une seule fois dans Supabase : SQL Editor → New query → coller → Run
-- Les votes des joueurs sont rangés dans players.stats.votes (rien d'autre à créer).

create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  options jsonb not null,          -- liste de 2 à 5 choix, ex. ["🎡 Fête foraine", "🍂 Vendanges"]
  fin text not null,               -- dernier jour du vote, « AAAA-MM-JJ »
  created_at timestamptz not null default now()
);

alter table public.votes enable row level security;
create policy "lecture publique"     on public.votes for select using (true);
create policy "creation publique"    on public.votes for insert with check (true);
create policy "modification publique" on public.votes for update using (true) with check (true);
-- la suppression reste fermée
