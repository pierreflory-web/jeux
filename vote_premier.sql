-- Premier vote du saloon : « Quel est ton jeu préféré ? »
-- À exécuter APRÈS votes.sql, dans Supabase : SQL Editor → New query → coller → Run
-- Le vote apparaît sur l'accueil de chaque joueur pendant 7 jours, jusqu'au 7 décembre 2026 inclus.

insert into public.votes (question, options, fin) values (
  'Quel est ton jeu préféré ?',
  '["🤠 La Traque de Mac Blain", "🔎 Quest — L''enquête", "🐴 Le Ranch", "🧙‍♀️ Witch", "🧊 Cubix", "📮 Courrier Express", "🎨 Painting Further Away", "☕ Ronron Café", "🏙️ Ma Ville", "🎄 Le sapin des surprises", "🍬 Les Petites Perles", "🃏 Studio de cartes", "🗺️ La Chasse au Trésor"]'::jsonb,
  '2026-12-07'
);
