-- Mon monde d'eau : les boissons, les perles, les animaux et les décors de chaque joueur
-- À exécuter une seule fois dans Supabase : SQL Editor → New query → coller → Run
-- (le relancer ne casse rien et n'efface rien)

alter table public.players add column if not exists eau jsonb;

notify pgrst, 'reload schema';
