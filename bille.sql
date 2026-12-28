-- Bille en tête : la progression de chaque joueur (niveaux réussis, pièces d'or, billes, circuits)
-- À exécuter une seule fois dans Supabase : SQL Editor → New query → coller → Run
-- (le relancer ne casse rien et n'efface rien)

alter table public.players add column if not exists bille jsonb;

notify pgrst, 'reload schema';
