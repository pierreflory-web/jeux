-- La Chasse au Trésor : la carte partagée de la semaine et la sauvegarde de chaque joueur
-- À exécuter une seule fois dans Supabase : SQL Editor → New query → coller → Run

-- Les trous creusés (une ligne par case ; une case ne peut être creusée qu'une fois par semaine)
create table if not exists public.tresor_digs (
  id uuid primary key default gen_random_uuid(),
  week_id text not null,                 -- le lundi de la semaine, ex. 2026-11-30
  r smallint not null check (r between 0 and 9),
  c smallint not null check (c between 0 and 9),
  player_id uuid not null references public.players(id),
  pseudo text not null,
  objet boolean not null default false,  -- un objet a été trouvé (lequel reste secret)
  created_at timestamptz not null default now(),
  unique (week_id, r, c)
);
create index if not exists tresor_digs_week_idx on public.tresor_digs (week_id);

-- Accès : lecture et création ouvertes à la clé publique, comme pour les autres tables
-- (cadre familial ; la clé service_role reste seule à pouvoir modifier ou supprimer)
alter table public.tresor_digs enable row level security;
create policy "lecture publique"  on public.tresor_digs for select using (true);
create policy "creation publique" on public.tresor_digs for insert with check (true);

-- Les coups de pelle sur les cailloux : 4 coups pour en casser un, ceux de toute la famille comptent
-- (chaque coup porte son numéro 1 à 4 : deux joueurs ne peuvent pas donner le même)
create table if not exists public.tresor_coups (
  week_id text not null,
  r smallint not null check (r between 0 and 9),
  c smallint not null check (c between 0 and 9),
  n smallint not null check (n between 1 and 4),
  player_id uuid not null references public.players(id),
  pseudo text not null,
  created_at timestamptz not null default now(),
  primary key (week_id, r, c, n)
);
alter table public.tresor_coups enable row level security;
create policy "lecture publique"  on public.tresor_coups for select using (true);
create policy "creation publique" on public.tresor_coups for insert with check (true);

-- Les reçus du butin : une ligne par joueur payé et par semaine (personne n'est payé deux fois)
create table if not exists public.tresor_paid (
  week_id text not null,
  player_id uuid not null references public.players(id),
  part integer not null,
  created_at timestamptz not null default now(),
  primary key (week_id, player_id)
);
alter table public.tresor_paid enable row level security;
create policy "lecture publique"  on public.tresor_paid for select using (true);
create policy "creation publique" on public.tresor_paid for insert with check (true);

-- La sauvegarde de chaque joueur : pelles du jour, sac d'objets, notes secrètes, parts de butin reçues
alter table public.players add column if not exists tresor jsonb;
