-- Le Grand Quiz : une ligne pour l'écran de l'animatrice (« host ») et une par tribu (« t0 » à « t3 »)
-- À exécuter une seule fois dans Supabase : SQL Editor → New query → coller → Run
-- Pour tout effacer après le quiz : drop table public.quiz_live; drop function public.quiz_live_touch();

create table if not exists public.quiz_live (
  id text primary key,
  data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

-- L'heure du serveur, pour savoir quelle tribu a répondu la première
create or replace function public.quiz_live_touch() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists quiz_live_touch on public.quiz_live;
create trigger quiz_live_touch before insert or update on public.quiz_live
  for each row execute function public.quiz_live_touch();

alter table public.quiz_live enable row level security;
create policy "lecture publique"      on public.quiz_live for select using (true);
create policy "creation publique"     on public.quiz_live for insert with check (true);
create policy "mise a jour publique"  on public.quiz_live for update using (true) with check (true);
