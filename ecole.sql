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

-- Supprimer une leçon partagée : elle quitte la bibliothèque quand son auteur la supprime
-- et que plus personne ne l'a prise chez soi. Ces deux tables ne sont lisibles que par les fonctions.
create table if not exists public.ecole_proprio (
  lecon_id uuid primary key,
  jeton text not null check (char_length(jeton) between 20 and 80),   -- secret gardé par l'auteur sur son appareil
  parti boolean not null default false                                -- l'auteur l'a supprimée chez lui
);
create table if not exists public.ecole_prises (
  lecon_id uuid not null,
  qui text not null check (char_length(qui) between 20 and 80),
  primary key (lecon_id, qui)
);
alter table public.ecole_proprio enable row level security;
alter table public.ecole_prises  enable row level security;

create or replace function public.ecole_existe(c uuid, recent boolean) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.ecole_cours  x where x.id = c and not x.retire and (not recent or x.created_at > now() - interval '10 minutes'))
      or exists (select 1 from public.ecole_lecons x where x.id = c and not x.retire and (not recent or x.created_at > now() - interval '10 minutes'))
$$;
-- cache la leçon si l'auteur est parti et que personne ne l'a ; renvoie vrai si elle est cachée
create or replace function public.ecole_menage(c uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.ecole_proprio p where p.lecon_id = c and p.parti)
     and not exists (select 1 from public.ecole_prises r where r.lecon_id = c) then
    update public.ecole_cours  set retire = true where id = c;
    update public.ecole_lecons set retire = true where id = c;
    return true;
  end if;
  return false;
end $$;
create or replace function public.ecole_deposer(c uuid, j text) returns void
language sql security definer set search_path = '' as $$
  insert into public.ecole_proprio (lecon_id, jeton) select c, j where public.ecole_existe(c, true) on conflict do nothing
$$;
create or replace function public.ecole_prendre(c uuid, q text) returns void
language sql security definer set search_path = '' as $$
  insert into public.ecole_prises (lecon_id, qui) select c, q where public.ecole_existe(c, false) on conflict do nothing
$$;
create or replace function public.ecole_rendre(c uuid, q text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.ecole_prises r where r.lecon_id = c and r.qui = q;
  return public.ecole_menage(c);
end $$;
create or replace function public.ecole_retirer(c uuid, j text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.ecole_proprio p set parti = true where p.lecon_id = c and p.jeton = j;
  if not found then return false; end if;
  return public.ecole_menage(c);
end $$;
create or replace function public.ecole_combien(c uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.ecole_prises r where r.lecon_id = c
$$;
notify pgrst, 'reload schema';
