-- Prête pour le collège : le sac de chaque joueur (matières, couleurs des cahiers, emploi du temps A/B, listes, plante, réglages)
-- À exécuter une seule fois dans Supabase : SQL Editor → New query → coller → Run
-- (le relancer ne casse rien et n'efface rien)

alter table public.players add column if not exists college jsonb;

notify pgrst, 'reload schema';
