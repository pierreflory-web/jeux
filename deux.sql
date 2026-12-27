-- Jouer à deux : les invitations et les parties à deux joueurs
-- À exécuter dans Supabase (une fois suffit ; le relancer ne casse rien) : SQL Editor → New query → coller → Run

create table if not exists public.deux_parties (
  id uuid primary key default gen_random_uuid(),
  a uuid not null references public.players(id),        -- celui qui invite
  b uuid not null references public.players(id),        -- celui qui est invité
  na text not null, nb text not null,                   -- leurs pseudos
  ava text not null default '🙂', avb text not null default '🙂',
  quand timestamptz not null,                           -- l'heure du rendez-vous
  quand2 timestamptz,                                   -- une autre heure proposée…
  quand2_par text check (quand2_par in ('a', 'b')),     -- … et par qui
  jeux jsonb not null default '[]'::jsonb,              -- [{ k: jeu, par: 'a'|'b', a: oui/non/null, b: oui/non/null }]
  statut text not null default 'propose' check (statut in ('propose', 'jeu', 'fini', 'refuse', 'annule', 'expire')),
  ok_a boolean not null default false,                  -- « J'accepte » à l'heure dite
  ok_b boolean not null default false,
  vu_a timestamptz, vu_b timestamptz,                   -- dernière présence de chacun
  emote_a jsonb, emote_b jsonb,                         -- dernier petit message envoyé
  jeu jsonb,                                            -- la partie en cours
  scores jsonb not null default '{"a":0,"b":0}'::jsonb,
  rev integer not null default 0,                       -- évite que deux téléphones s'écrasent
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (a <> b)
);
create index if not exists deux_parties_a_idx on public.deux_parties (a, statut);
create index if not exists deux_parties_b_idx on public.deux_parties (b, statut);

-- L'heure du serveur, notée à chaque changement (les deux téléphones comptent ainsi les mêmes 30 secondes)
create or replace function public.deux_parties_heure() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists deux_parties_heure on public.deux_parties;
create trigger deux_parties_heure before update on public.deux_parties
  for each row execute function public.deux_parties_heure();

-- Accès : lecture, création et mise à jour ouvertes à la clé publique, comme pour les autres tables
-- (cadre familial ; la suppression reste fermée)
alter table public.deux_parties enable row level security;
drop policy if exists "lecture publique"     on public.deux_parties;
drop policy if exists "creation publique"    on public.deux_parties;
drop policy if exists "mise a jour publique" on public.deux_parties;
create policy "lecture publique"     on public.deux_parties for select using (true);
create policy "creation publique"    on public.deux_parties for insert with check (true);
create policy "mise a jour publique" on public.deux_parties for update using (true) with check (true);


-- L'Historique : les gâteaux (vote de 24 heures) et les histoires publiées
create table if not exists public.deux_souvenirs (
  id uuid primary key default gen_random_uuid(),
  cle text not null unique,                             -- la partie d'où il vient : jamais rangé deux fois
  sorte text not null check (sorte in ('gateau', 'histoire')),
  a uuid not null references public.players(id),
  b uuid not null references public.players(id),
  na text not null, nb text not null,
  ava text not null default '🙂', avb text not null default '🙂',
  contenu jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists deux_souvenirs_idx on public.deux_souvenirs (sorte, created_at desc);

-- Un vote par joueur : 'a' ou 'b' pour un gâteau, 'oui' ou 'non' pour aimer une histoire
create table if not exists public.deux_votes (
  souvenir uuid not null references public.deux_souvenirs(id),
  joueur uuid not null references public.players(id),
  choix text not null check (choix in ('a', 'b', 'oui', 'non')),
  created_at timestamptz not null default now(),
  primary key (souvenir, joueur)
);

alter table public.deux_souvenirs enable row level security;
alter table public.deux_votes     enable row level security;
drop policy if exists "lecture publique"     on public.deux_souvenirs;
drop policy if exists "creation publique"    on public.deux_souvenirs;
drop policy if exists "lecture publique"     on public.deux_votes;
drop policy if exists "creation publique"    on public.deux_votes;
drop policy if exists "mise a jour publique" on public.deux_votes;
create policy "lecture publique"     on public.deux_souvenirs for select using (true);
create policy "creation publique"    on public.deux_souvenirs for insert with check (true);
create policy "lecture publique"     on public.deux_votes for select using (true);
create policy "creation publique"    on public.deux_votes for insert with check (true);
create policy "mise a jour publique" on public.deux_votes for update using (true) with check (true);
