-- Le Sapin à Messages : les sapins décorés et les boules-messages de la famille
-- À exécuter une seule fois dans Supabase : SQL Editor → New query → coller → Run

-- Un sapin par joueur (id = son player_id) et le sapin familial (id = 'famille') : leur décoration
create table if not exists public.boules_sapins (
  id text primary key,                   -- player_id du propriétaire, ou 'famille'
  pseudo text,                           -- pseudo du propriétaire (vide pour le sapin familial)
  deco jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.boules_sapins enable row level security;
create policy "lecture publique"     on public.boules_sapins for select using (true);
create policy "creation publique"    on public.boules_sapins for insert with check (true);
create policy "mise a jour publique" on public.boules_sapins for update using (true) with check (true);

-- Les boules : une ligne par boule accrochée, avec son petit mot (ouvert le 25 décembre)
create table if not exists public.boules_boules (
  id uuid primary key default gen_random_uuid(),
  sapin text not null,                   -- id du sapin (player_id ou 'famille')
  auteur uuid not null references public.players(id),
  pseudo text not null,
  couleur text not null,
  motif text not null,
  msg text not null default '' check (char_length(msg) <= 200),
  stickers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists boules_boules_sapin_idx on public.boules_boules (sapin);
-- Lecture et création ouvertes à la clé publique, comme pour les autres tables
-- (cadre familial ; la clé service_role reste seule à pouvoir modifier ou supprimer)
alter table public.boules_boules enable row level security;
create policy "lecture publique"  on public.boules_boules for select using (true);
create policy "creation publique" on public.boules_boules for insert with check (true);
