-- École : la bibliothèque des leçons partagées entre les joueurs (Mes dialogues)
-- À exécuter dans Supabase (une fois suffit ; le relancer ne casse rien) : SQL Editor → New query → coller → Run

create table if not exists public.ecole_lecons (
  id uuid primary key default gen_random_uuid(),
  auteur text not null default '' check (char_length(auteur) <= 40),
  classe text not null default '' check (char_length(classe) <= 12),   -- « 5e 1 »
  titre text not null check (char_length(titre) between 1 and 60),
  langue text not null check (langue in ('es', 'en')),
  contenu jsonb not null check (pg_column_size(contenu) < 60000),   -- { lignes, persos, vocab }
  retire boolean not null default false,                             -- mettre true pour cacher une leçon
  created_at timestamptz not null default now()
);
create index if not exists ecole_lecons_idx on public.ecole_lecons (created_at desc);

-- Accès : lecture et création ouvertes à la clé publique, comme pour les autres tables
-- (modifier, cacher ou supprimer se fait seulement depuis Supabase)
alter table public.ecole_lecons enable row level security;
drop policy if exists "lecture publique"  on public.ecole_lecons;
drop policy if exists "creation publique" on public.ecole_lecons;
create policy "lecture publique"  on public.ecole_lecons for select using (not retire);
create policy "creation publique" on public.ecole_lecons for insert with check (not retire);

notify pgrst, 'reload schema';

-- Erreurs signalées sur une leçon partagée : la phrase fausse et la correction proposée
create table if not exists public.ecole_signalements (
  id uuid primary key default gen_random_uuid(),
  lecon_id uuid not null references public.ecole_lecons (id) on delete cascade,
  auteur text not null default '' check (char_length(auteur) <= 40),
  avant text not null check (char_length(avant) between 1 and 400),
  apres text not null check (char_length(apres) between 1 and 400),
  retire boolean not null default false,      -- mettre true pour cacher un signalement
  created_at timestamptz not null default now()
);
alter table public.ecole_signalements enable row level security;
drop policy if exists "lecture publique"  on public.ecole_signalements;
drop policy if exists "creation publique" on public.ecole_signalements;
create policy "lecture publique"  on public.ecole_signalements for select using (not retire);
create policy "creation publique" on public.ecole_signalements for insert with check (not retire);
notify pgrst, 'reload schema';

-- Mes leçons : les cours partagés (texte, cartes mentales, exercices)
create table if not exists public.ecole_cours (
  id uuid primary key default gen_random_uuid(),
  auteur text not null default '' check (char_length(auteur) <= 40),
  classe text not null default '' check (char_length(classe) <= 12),
  titre text not null check (char_length(titre) between 1 and 60),
  matiere text not null default 'Autre' check (char_length(matiere) <= 30),
  contenu jsonb not null check (pg_column_size(contenu) < 60000),
  retire boolean not null default false,      -- mettre true pour cacher une leçon
  created_at timestamptz not null default now()
);
create index if not exists ecole_cours_idx on public.ecole_cours (created_at desc);
alter table public.ecole_cours enable row level security;
drop policy if exists "lecture publique"  on public.ecole_cours;
drop policy if exists "creation publique" on public.ecole_cours;
create policy "lecture publique"  on public.ecole_cours for select using (not retire);
create policy "creation publique" on public.ecole_cours for insert with check (not retire);
notify pgrst, 'reload schema';
