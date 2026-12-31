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
