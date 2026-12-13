-- Hyper Bunger Park : la sauvegarde du parc de chaque joueur, et les cadeaux entre membres de la famille
-- À exécuter une seule fois dans Supabase : SQL Editor → New query → coller → Run

-- La sauvegarde du parc (thème, pièces du parc, manèges, décorations, personnage…)
alter table public.players add column if not exists parc jsonb;

-- Les cadeaux : un tour de manège fait chez quelqu'un, des pièces, un banc ou un lampadaire offerts
-- (une ligne par cadeau ; le joueur qui le reçoit les lit à sa prochaine partie)
create table if not exists public.parc_cadeaux (
  id bigint generated always as identity primary key,
  to_id uuid not null references public.players(id),
  from_id uuid not null references public.players(id),
  from_pseudo text not null,
  kind text not null check (kind in ('tour', 'pieces', 'banc', 'lampadaire')),
  n integer not null default 1 check (n between 1 and 100),
  created_at timestamptz not null default now()
);
create index if not exists parc_cadeaux_to_idx on public.parc_cadeaux (to_id, created_at);

-- Accès : lecture et création ouvertes à la clé publique, comme pour les autres tables
-- (cadre familial ; la clé service_role reste seule à pouvoir modifier ou supprimer)
alter table public.parc_cadeaux enable row level security;
create policy "lecture publique"  on public.parc_cadeaux for select using (true);
create policy "creation publique" on public.parc_cadeaux for insert with check (true);
