/* Mes Jeux — module partagé : points, pièces, défi du jour, semaine, badges.
   Chargé par les jeux et le lanceur :
   <script src="https://pierreflory-web.github.io/jeux/points.js"></script>
   À la victoire : MesJeux.award('cowboy', [[50,'Victoire'],...], {secs: 312})
   Règle : première victoire du jour = plein tarif ; les suivantes = 10 points. */
(function () {
  const SB_URL = "https://xmuohrglecqtpoyzssfj.supabase.co/rest/v1";
  const SB_KEY = "sb_publishable_Y9EMQFz64Vt0n1GAs9wv1A_ciDRgNVz";
  const SESSION_KEY = "mesjeux_session";

  function session() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch (e) { return null; }
  }

  async function sb(path, options) {
    const res = await fetch(SB_URL + path, Object.assign({}, options, {
      headers: {
        "apikey": SB_KEY,
        "Authorization": "Bearer " + SB_KEY,
        "Content-Type": "application/json"
      }
    }));
    if (!res.ok) throw new Error("supabase " + res.status);
    return res.status === 204 ? null : res.json();
  }

  function fmt(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function today() { return fmt(new Date()); }
  function weekId() { // le lundi de la semaine en cours
    const d = new Date();
    d.setDate(d.getDate() - (d.getDay() + 6) % 7);
    return fmt(d);
  }
  function daySeed() { // même graine pour tous les joueurs un jour donné
    const d = new Date();
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }

  // ——— Badges ———
  const BADGES = {
    premiere:      ["🥇", "Première victoire", "Gagner une première partie"],
    chasseur:      ["🤠", "Chasseur de prime", "Capturer Mac Blain"],
    detective:     ["🔎", "Détective", "Résoudre l'enquête Quest"],
    eclair:        ["⚡", "Éclair", "Mac Blain en moins de 5 min"],
    sansfaute:     ["🧠", "Sans-faute", "Quest juste du premier coup"],
    fidele:        ["📅", "Fidèle", "7 jours de jeu"],
    veteran:       ["🗓️", "Vétéran", "30 jours de jeu"],
    habitue:       ["🃏", "Habitué du saloon", "10 mini-jeux réussis"],
    voltigeuse:    ["🧹", "Voltigeuse", "Traverser 10 anneaux d'un vol (Witch)"],
    grande_voltige:["🥇", "Grande Voltige", "20 anneaux d'un vol — le cadre Or est offert"],
    cube_combo:    ["🔥", "Combo Max", "Multiplicateur x8 sur Cubix"],
    cube_survivant:["🛡️", "Survivant", "Atteindre la vague 5 de Cubix"],
    cube_millier:  ["🟦", "Millier", "1 000 points en une partie de Cubix"],
    postier:       ["📬", "Postier", "Attraper 10 lettres d'une course (Courrier Express)"],
    grand_galop:   ["🐎", "Grand Galop", "Parcourir 1 000 m d'une course (Courrier Express)"],
    messager:      ["📯", "Messager Légendaire", "2 000 m d'une course — le courrier est passé !"],
    fermier:       ["🌾", "Fermier", "S'occuper de son ranch"],
    eleveur:       ["🐮", "Grand éleveur", "8 animaux au ranch"],
    forain:        ["🎡", "Forain", "Accueillir 50 clients en une journée dans Hyper Bunger Park"],
    grand_forain:  ["🎢", "Grand forain", "Atteindre le niveau 5 de son parc d'attractions"],
    roi_maneges:   ["👑", "Roi des manèges", "Accueillir 1 000 clients dans son parc d'attractions"],
    lutin_postier: ["🎄", "Lutin postier", "Accrocher 5 boules au Sapin à Messages"],
    pere_noel:     ["🎅", "Père Noël", "Accrocher 15 boules au Sapin à Messages"],
    collectionneur:["🦁", "Collectionneur", "10 avatars possédés"],
    econome:       ["💰", "Économe", "100 pièces en poche"],
    genereux:      ["🎁", "Généreux", "Offrir un cadeau"],
    champion:      ["🏆", "Champion", "1ᵉʳ du classement de la semaine"],
    chercheur_or:  ["💰", "Chercheur d'or", "Trouver le coffre de la Chasse au Trésor"],
    grand_terrassier:["⛏️", "Grand Terrassier", "Creuser 100 cases à la Chasse au Trésor"],
    brise_glace:   ["🧊", "Brise-glace", "Casser un caillou ou un bloc de glace à la Chasse au Trésor"],
    fouineur:      ["🎒", "Fouineur", "Déterrer 10 objets à la Chasse au Trésor"],
    legende_pirates:["🏴‍☠️", "Légende des pirates", "Trouver un objet légendaire à la Chasse au Trésor"],
    objectif:      ["🎯", "Objectif réussi", "Réussir les 3 objectifs d'une semaine"],
    maitre_objectifs:["🎖️", "Maître des objectifs", "Réussir les objectifs 4 semaines"],
    bon_binome:    ["🤝", "Bon binôme", "Finir 1er du classement des duos"],
    triple_couronne:["🏆", "Triple couronne", "3 fois champion de la semaine"],
    legende:       ["👑", "Légende", "5 fois champion de la semaine"],
    chasseur_noel: ["🛷", "Chasseur de Noël", "Trouver les 10 cadeaux cachés le jour de Noël"],
    etoile:        ["⭐", "Étoile montante", "1 000 points au total"],
    grande_etoile: ["🌟", "Grande étoile", "5 000 points au total"],
    globe_trotter: ["🌍", "Globe-trotter", "Gagner à 5 jeux différents"],
    citoyen:       ["🗳️", "Citoyen du saloon", "Voter pour la 1ʳᵉ fois"],
    voix_peuple:   ["📣", "Voix du peuple", "Voter 5 fois"],
    pere_noel:     ["🎅", "Père Noël", "Ouvrir les 24 cases de l'Avent"],
    flair_chat:    ["🐾", "Flair de chat", "Trouver les 5 détails qui brillent dans l'enquête des miettes de Mystère à Ronronville, en une ou plusieurs parties"],
    oeil_lynx:     ["👁️", "Œil de lynx", "Trouver les 5 détails qui brillent dans l'enquête des pétales de Mystère à Ronronville, en une ou plusieurs parties"],
    moustaches_or: ["🏵️", "Moustaches d'or", "Trouver les 5 détails qui brillent dans l'enquête de l'addition de Mystère à Ronronville"],
    inventeur:     ["💡", "Inventeur", "Envoyer une idée à Feather"],
    reactif:       ["😀", "Réactif", "Réagir à 10 nouvelles du saloon"],
    riche:         ["🪙", "Riche", "500 pièces en poche"],
    centenaire:    ["📆", "Centenaire", "100 jours de jeu"],
    esprit_equipe: ["👥", "Esprit d'équipe", "Réussir le défi commun"],
    tour_france:   ["🗺️", "Tour de France", "Parcourir 3 000 m d'une course (Courrier Express)"],
    facteur_or:    ["✉️", "Facteur en or", "Attraper 20 lettres d'une course (Courrier Express)"],
    eleveur_legende:["🐑", "Éleveur de légende", "12 animaux au ranch"],
    genereux_dix:  ["💝", "Grand cœur", "Offrir 10 cadeaux"],
    duo_premier:   ["🎲", "Premier duo", "Gagner une première partie à deux"],
    duo_serie:     ["🔥", "Invincible", "Gagner 5 parties à deux de suite"],
    duo_rival:     ["🤺", "Grand rival", "Gagner 25 parties à deux"],
    duo_touche:    ["🃏", "Touche-à-tout", "Gagner à 4 jeux à deux différents"],
    duo_limier:    ["🐈", "Fin limier", "Trouver le chat secret en 5 questions ou moins"],
    bille_10:      ["🔮", "Bille en tête", "Réussir 10 niveaux de Bille en tête"],
    bille_roi:     ["👑", "Roi de la bille", "Réussir tous les niveaux de Bille en tête"],
    bille_cle:     ["🗝️", "Maître des clés", "Réussir 5 niveaux à porte de Bille en tête"],
    bille_loop:    ["🎢", "As du looping", "Faire 3 loopings dans un même circuit de Bille en tête"],
    bille_malin:   ["🧩", "Petit malin", "Réussir 10 défis « pièces maximum » de Bille en tête"],
    bille_archi:   ["📐", "Grand architecte", "Construire un circuit de 100 mètres dans le mode libre de Bille en tête"]
  };

  // ——— Défi du jour ———
  const DEFIS = [
    { game: "cowboy", match: "évasion",        label: "Capture Mac Blain sans le laisser s'évader", effet: "x2", texte: "pièces doublées !" },
    { game: "cowboy", match: "moins de 8",     label: "Capture Mac Blain en moins de 8 minutes",    effet: 15,  texte: "+15 points !" },
    { game: "quest",  match: "premier coup",   label: "Résous Quest en accusant juste du premier coup", effet: "x2", texte: "pièces doublées !" },
    { game: "quest",  match: "Tous les indices", label: "Résous Quest avec tous les indices",       effet: 15,  texte: "+15 points !" },
    { game: "mini",   match: null,             label: "Réussis le mini-jeu du jour",                effet: 10,  texte: "+10 points !" },
    { game: "ranch",  match: null,             label: "Soigne tous les animaux de ton ranch",       effet: 10,  texte: "+10 points !" },
    { game: "witch",  match: "10 anneaux et plus", label: "Traverse 10 anneaux et plus d'un vol (Witch)", effet: "x2", texte: "pièces doublées !" },
    { game: "cubix",  match: "vague 5",          label: "Atteins la vague 5 sur Cubix",               effet: "x2", texte: "pièces doublées !" },
    { game: "courrier", match: "10 lettres",     label: "Attrape 10 lettres et plus d'une course (Courrier Express)", effet: "x2", texte: "pièces doublées !" }
  ];
  function defiDuJour() { return DEFIS[daySeed() % DEFIS.length]; }

  // ——— Journal des exploits (fil des nouvelles du Saloon) ———
  function evenement(emoji, texte) {
    // silencieux : si la table n'existe pas encore, tant pis
    sb("/events", { method: "POST", body: JSON.stringify({ emoji: emoji, texte: texte }) }).catch(function () {});
  }

  // ——— Attribution des gains ———
  async function award(gameId, lines, extra) {
    extra = extra || {};
    const s = extra.pour || session(); // pour : un autre joueur, qui a tapé son code dans le jeu (Je bouge)
    if (!s) { toast(null, [], null, 0, 0, []); return; }
    try {
      const rows = await sb("/players?select=id,pseudo,points,coins,wins,badges,week_points,week_id,stats&id=eq." + s.id);
      const row = rows[0];
      if (!row) return;
      const wins = row.wins || {};
      const aucuneVictoireAvant = Object.keys(wins).length === 0;
      const repeat = wins[gameId] === today();
      let detail, total;
      if (repeat) {
        detail = [[10, "Déjà vainqueur aujourd'hui"]];
        if (gameId === "bille") detail = lines.slice(); // Bille en tête : 10 points et 1 pièce pour chaque niveau réussi
        total = 10;
        // le rayon Santé : chaque défi, chaque brossage compte en entier (la limite par jour est dans sante/commun.js et eau/index.html)
        if (["bouge", "dents", "humeur", "eau"].indexOf(gameId) !== -1) { detail = lines.slice(); total = lines.reduce(function (a, l) { return a + l[0]; }, 0); }
      } else {
        detail = lines.slice();
        total = lines.reduce(function (a, l) { return a + l[0]; }, 0);
        wins[gameId] = today();
      }
      let pieces = Math.max(1, Math.round(total / 10));
      if (gameId === "boules") pieces = 3;
      // objets d'aide utilisés pendant la partie : −10 % de points par objet (jamais moins de 50 %), les pièces ne changent pas
      const aidesN = aideCompteurLire(gameId);
      if (aidesN > 0) {
        const f = Math.max(0.5, 1 - 0.1 * aidesN);
        total = Math.max(1, Math.round(total * f));
        detail.push([0, "🎒 " + aidesN + " objet" + (aidesN > 1 ? "s" : "") + " d'aide utilisé" + (aidesN > 1 ? "s" : "") + " : points −" + Math.round((1 - f) * 100) + " %"]);
        aideCompteurRaz(gameId);
      } // Sapin à Messages : 3 pièces pour chaque boule accrochée

      // défi du jour
      const defi = defiDuJour();
      if (!repeat && defi.game === gameId && (!defi.match || lines.some(function (l) { return l[1].indexOf(defi.match) !== -1; }))) {
        if (defi.effet === "x2") { pieces *= 2; detail.push([0, "🎯 Défi du jour réussi — pièces doublées !"]); }
        else { total += defi.effet; detail.push([defi.effet, "🎯 Défi du jour réussi !"]); }
      }

      // badges gagnés pendant une partie
      const badges = (row.badges || []).slice();
      const nouveaux = [];
      function gagne(id) { if (badges.indexOf(id) === -1) { badges.push(id); nouveaux.push(id); } }
      if (!repeat) {
        if (aucuneVictoireAvant) gagne("premiere");
        if (gameId === "cowboy") gagne("chasseur");
        if (gameId === "quest") gagne("detective");
        if (gameId === "cowboy" && extra.secs != null && extra.secs < 300) gagne("eclair");
        if (gameId === "quest" && lines.some(function (l) { return l[1].indexOf("premier coup") !== -1; })) gagne("sansfaute");
        if (gameId === "ranch") gagne("fermier");
        if (gameId === "ranch" && extra.animaux >= 8) gagne("eleveur");
        if (gameId === "ranch" && extra.animaux >= 12) gagne("eleveur_legende");
      }
      // les badges de Witch dépendent du score du vol, même en repartie
      if (gameId === "witch" && extra.anneaux >= 10) gagne("voltigeuse");
      if (gameId === "witch" && extra.anneaux >= 20) gagne("grande_voltige");
      // les badges de Cubix dépendent de la partie, même en repartie
      if (gameId === "cubix" && extra.combo >= 8) gagne("cube_combo");
      if (gameId === "cubix" && extra.vague >= 5) gagne("cube_survivant");
      if (gameId === "cubix" && extra.score >= 1000) gagne("cube_millier");
      // les badges du Courrier Express dépendent de la course, même en repartie
      if (gameId === "courrier" && extra.lettres >= 10) gagne("postier");
      if (gameId === "courrier" && extra.m >= 1000) gagne("grand_galop");
      if (gameId === "courrier" && extra.m >= 2000) gagne("messager");
      if (gameId === "courrier" && extra.m >= 3000) gagne("tour_france");
      if (gameId === "courrier" && extra.lettres >= 20) gagne("facteur_or");
      // les badges de la Chasse au Trésor : le coffre trouvé, et 100 cases creusées au total
      if (gameId === "tresor" && extra.tresor) gagne("chercheur_or");
      if (gameId === "tresor" && extra.cases >= 100) gagne("grand_terrassier");
      if (gameId === "tresor" && extra.casses >= 1) gagne("brise_glace");
      if (gameId === "tresor" && extra.objets >= 10) gagne("fouineur");
      if (gameId === "tresor" && extra.legende) gagne("legende_pirates");
      // les badges d'Hyper Bunger Park : la journée réussie, le niveau du parc et le total de clients
      if (gameId === "parc") gagne("forain");
      if (gameId === "parc" && extra.niveau >= 5) gagne("grand_forain");
      if (gameId === "parc" && extra.clients >= 1000) gagne("roi_maneges");
      // les badges du Sapin à Messages : le nombre de boules accrochées au total
      if (gameId === "boules" && extra.boules >= 5) gagne("lutin_postier");
      if (gameId === "boules" && extra.boules >= 15) gagne("pere_noel");
      // les badges de Mystère à Ronronville : les 5 détails repérés, un badge par enquête
      if (gameId === "ronronville" && extra.flair) gagne("flair_chat");
      if (gameId === "ronronville" && extra.lynx) gagne("oeil_lynx");
      if (gameId === "ronronville" && extra.moustaches) gagne("moustaches_or");
      // la Grande Voltige offre le cadre Or de la boutique
      let statsMaj = null;
      if (nouveaux.indexOf("grande_voltige") !== -1) {
        const st = row.stats || {};
        const cadres = (st.cadres || []).slice();
        if (cadres.indexOf("or") === -1) {
          cadres.push("or");
          statsMaj = Object.assign({}, st, { cadres: cadres });
        }
      }
      // chaque badge gagné rapporte 10 pièces
      let coinsApres = (row.coins || 0) + pieces + nouveaux.length * 10;
      if (coinsApres >= 100) gagne("econome");
      coinsApres = (row.coins || 0) + pieces + nouveaux.length * 10;

      const wk = weekId();
      const maj = {
        points: row.points + total,
        coins: coinsApres,
        wins: wins,
        badges: badges,
        week_points: (row.week_id === wk ? (row.week_points || 0) : 0) + total,
        week_id: wk
      };
      if (statsMaj) maj.stats = statsMaj;
      // tournoi de Noël : on note les points gagnés ce jour-là, jeu par jeu (ajout, sans effet les autres jours)
      try {
        if (today().slice(5) === "12-25") {
          const stN = Object.assign({}, maj.stats || row.stats || {});
          const an = today().slice(0, 4);
          const nl = stN.noel && String(stN.noel.a) === an ? Object.assign({}, stN.noel) : { a: an };
          nl.tn = Object.assign({}, nl.tn || {});
          nl.tn[gameId] = (nl.tn[gameId] || 0) + total;
          stN.noel = nl; maj.stats = stN;
        }
      } catch (e) {}
      await sb("/players?id=eq." + s.id, {
        method: "PATCH",
        body: JSON.stringify(maj)
      });
      try {
        if (!extra.pour) localStorage.setItem(SESSION_KEY, JSON.stringify(Object.assign({}, s, { points: row.points + total }))); // un invité ne prend jamais la place du joueur connecté
      } catch (e) {}
      toast(s.pseudo, detail, row.points + total, pieces, coinsApres, nouveaux, villeRessources(gameId, extra, pieces));
      // le fil des exploits
      if (!repeat) {
        if (gameId === "cowboy") {
          const t = extra.secs != null ? " en " + Math.floor(extra.secs / 60) + " min " + (extra.secs % 60) + " s" : "";
          evenement("🤠", s.pseudo + " a capturé Mac Blain" + t + " !");
        }
        if (gameId === "quest") evenement("🔎", s.pseudo + " a résolu l'enquête Quest !");
        if (gameId === "ranch") {
          const n = extra.animaux || 0;
          evenement("🌾", s.pseudo + " a soigné " + (n > 1 ? "ses " + n + " animaux au ranch" : "son ranch") + " !");
        }
        if (gameId === "witch") {
          const n = extra.anneaux || 0;
          evenement("🧙", s.pseudo + " a traversé " + n + " anneau" + (n > 1 ? "x" : "") + " sur son balai !");
        }
        if (gameId === "cubix") {
          evenement("🟦", s.pseudo + " a marqué " + (extra.score || 0) + " points au canon de Cubix !");
        }
        if (gameId === "courrier") {
          evenement("📬", s.pseudo + " a galopé " + (extra.m || 0) + " m et livré " + (extra.lettres || 0) + " lettre" + ((extra.lettres || 0) > 1 ? "s" : "") + " !");
        }
        if (gameId === "saloon") evenement("📜", s.pseudo + " a livré la commande du saloon !");
        if (gameId === "boules") evenement("🎄", s.pseudo + " a accroché une boule de Noël sur " + (extra.famille ? "le grand sapin" : "un sapin de Noël") + " !");
        if (gameId === "ronronville") evenement("🐾", s.pseudo + " a résolu le mystère de Ronronville !");
        if (gameId === "parc") evenement("🎡", s.pseudo + " a accueilli " + (extra.jour || 50) + " clients dans son parc d'attractions !");
      }
      // le coffre peut être trouvé après la première partie du jour : annoncé à chaque fois
      if (gameId === "tresor" && extra.tresor) evenement("🗺️", s.pseudo + " a trouvé le coffre de la Chasse au Trésor !");
      nouveaux.forEach(function (b) {
        evenement("🎖️", s.pseudo + " a gagné le badge " + BADGES[b][0] + " " + BADGES[b][1] + " !");
      });
      await villeGains(s.id, gameId, extra, pieces);
      return { total: total, pieces: pieces, nouveauxBadges: nouveaux };
    } catch (e) { /* pas de réseau : la victoire reste, les points attendront */ }
  }

  // ——— Ma Ville : chaque partie envoie des ressources à la ville du joueur ———
  // La ville les récupère (avec les plafonds du jour) à sa prochaine ouverture.
  function villeRessources(gameId, extra, pieces) {
    const r = { p: 10 + pieces * 2 }; // des dollars pour la ville, à chaque partie
    if (gameId === "courrier") r.b = Math.min(15, Math.floor((extra.m || 0) / 100));
    if (gameId === "cubix") r.pi = Math.min(15, Math.max(1, Math.floor((extra.score || 0) / 80)));
    if (gameId === "ranch") r.f = Math.min(10, 2 + (extra.animaux || 0));
    if (gameId === "witch") r.m = Math.min(4, Math.floor((extra.anneaux || 0) / 5));
    if (gameId === "tresor") r.pi = Math.min(10, 2 * (extra.jour || 0));
    if (gameId === "parc") r.b = Math.min(10, 2 + (extra.niveau || 1));
    return r;
  }
  async function villeEnvoi(playerId, item) {
    try {
      const rows = await sb("/players?select=ville_gains&id=eq." + playerId);
      if (!rows[0]) return;
      const g = (rows[0].ville_gains || []).slice(-60);
      g.push(Object.assign({ d: today(), at: Date.now() }, item));
      await sb("/players?id=eq." + playerId, { method: "PATCH", body: JSON.stringify({ ville_gains: g }) });
    } catch (e) { /* colonne absente ou pas de réseau : tant pis */ }
  }
  function villeGains(playerId, gameId, extra, pieces) {
    const item = { g: gameId, r: villeRessources(gameId, extra || {}, pieces || 1) };
    if (gameId === "cowboy") item.u = "prison";
    if (gameId === "witch") item.anneaux = (extra || {}).anneaux || 0;
    return villeEnvoi(playerId, item);
  }

  function toast(pseudo, detail, total, pieces, totalPieces, nouveauxBadges, villeR) {
    const old = document.getElementById("mesjeux-toast");
    if (old) old.remove();
    const el = document.createElement("div");
    el.id = "mesjeux-toast";
    el.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;" +
      "background:#2a1445;color:#f0eaff;border:2px solid #ffd27a;border-radius:16px;" +
      "padding:14px 34px 14px 22px;cursor:pointer;font-family:Georgia,serif;font-size:16px;text-align:center;" +
      "box-shadow:0 8px 30px rgba(0,0,0,.5);max-width:88vw;line-height:1.5;";
    if (!pseudo) {
      el.innerHTML = "⭐ <b>Connecte-toi sur « Mes Jeux »</b> pour gagner des points la prochaine fois !";
    } else {
      const gained = detail.reduce(function (a, l) { return a + l[0]; }, 0);
      el.innerHTML =
        "<div style='font-size:22px;color:#ffd27a;font-weight:bold;'>⭐ +" + gained + " points, " + pseudo + " !</div>" +
        detail.map(function (l) {
          return "<div style='color:" + (l[1].indexOf("🎯") !== -1 ? "#ff9dd6" : "#c9b3e8") + ";font-size:14px;'>" +
            (l[0] ? "+" + l[0] + " — " : "") + l[1] + "</div>";
        }).join("") +
        (nouveauxBadges || []).map(function (b) {
          return "<div style='color:#2ee6a8;font-size:14px;'>🎖️ Nouveau badge : " + BADGES[b][0] + " " + BADGES[b][1] + " ! (+10 🪙)</div>";
        }).join("") +
        ((nouveauxBadges || []).indexOf("grande_voltige") !== -1
          ? "<div style='color:#ffd27a;font-size:14px;'>🖼️ Le cadre <b>Or</b> est à toi — offert !</div>" : "") +
        "<div style='margin-top:6px;color:#ffd27a;'>🪙 +" + pieces + " pièce" + (pieces > 1 ? "s" : "") +
        " — Total : " + total + " pts · " + totalPieces + " pièce" + (totalPieces > 1 ? "s" : "") + "</div>" +
        (villeR ? "<div style='margin-top:4px;color:#f5c4b3;font-size:14px;'>🏘️ Pour ta ville : " +
          Object.keys(villeR).filter(function (k) { return villeR[k] > 0; }).map(function (k) {
            return "+" + villeR[k] + " " + { p: "$", b: "bois", pi: "pierre", f: "foin", m: "magie" }[k];
          }).join(" · ") + "</div>" : "");
    }
    el.innerHTML += "<span style='position:absolute;top:6px;right:12px;font-size:18px;color:#c9b3e8;'>✕</span>" +
      "<div style='color:#8f7bb0;font-size:12px;margin-top:6px;'>Touche pour fermer</div>";
    el.onclick = function () { el.remove(); };
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 20000);
  }

  // ——— Flèche « retour à Mes Jeux » (ajoutée automatiquement dans les jeux listés ci-dessous) ———
  // Petite, discrète (elle s'estompe), déplaçable par appui long, avec confirmation avant de quitter.
  // Un jeu peut la refuser : window.MESJEUX_SANS_RETOUR = true  ou  <meta name="mesjeux-retour" content="non">.
  var RETOUR_URL = "https://pierreflory-web.github.io/jeux/";
  var RETOUR_PAGES = {            // emplacement par défaut, choisi pour ne cacher aucun texte
    "/cowboy-city/": "top:64px;left:8px;",
    "/quest/": "top:max(8px,env(safe-area-inset-top));left:8px;",
    "/witch/": "top:max(8px,env(safe-area-inset-top));left:8px;",
    "/cubix/": "top:max(8px,env(safe-area-inset-top));left:8px;",
    "/courrier/": "bottom:max(8px,env(safe-area-inset-bottom));left:8px;",
    "/painting/": "top:max(8px,env(safe-area-inset-top));left:8px;",
    "/ronrons/": "top:max(8px,env(safe-area-inset-top));left:8px;",
    "/perles/": "bottom:max(8px,env(safe-area-inset-bottom));left:8px;",
    "/parc/": "top:max(8px,env(safe-area-inset-top));right:8px;"
  };
  function retourConfirmer() {
    if (document.getElementById("mj-retour-box")) return;
    var f = document.createElement("div");
    f.id = "mj-retour-box";
    f.style.cssText = "position:fixed;inset:0;z-index:2147483600;background:#0a0414cc;display:flex;align-items:center;justify-content:center;padding:24px;font-family:-apple-system,sans-serif;";
    f.innerHTML = "<div style='background:#2a1445;border:1px solid #ffd27a;border-radius:16px;padding:20px 18px;max-width:300px;text-align:center;color:#f0eaff;'>" +
      "<div style='font-size:34px;'>🤠</div>" +
      "<div style='font-size:18px;font-weight:700;color:#ffd27a;margin:6px 0;'>Retourner à Mes Jeux ?</div>" +
      "<div style='font-size:14px;color:#c9b3e8;margin-bottom:16px;'>Ta partie en cours sera perdue.</div>" +
      "<a href='" + RETOUR_URL + "' style='display:block;background:#ffd27a;color:#2a1445;font-weight:700;border-radius:12px;padding:12px;text-decoration:none;font-size:16px;'>Retourner</a>" +
      "<button type='button' id='mj-retour-non' style='margin-top:10px;background:none;border:0;color:#c9b3e8;font-size:15px;padding:8px;cursor:pointer;'>Rester</button></div>";
    f.addEventListener("click", function (e) { if (e.target === f || e.target.id === "mj-retour-non") f.remove(); });
    document.body.appendChild(f);
  }
  function retourAjouter(cle) {
    try {
      var pos = RETOUR_PAGES[cle];
      if (!pos || window.MESJEUX_SANS_RETOUR || document.getElementById("mj-retour") ||
          document.querySelector("meta[name='mesjeux-retour'][content='non']")) return;
      var S = 32, cleStock = "mesjeux_retour_" + cle;
      var a = document.createElement("button");
      a.id = "mj-retour"; a.type = "button"; a.textContent = "←";
      a.setAttribute("aria-label", "Retour à Mes Jeux");
      a.style.cssText = "position:fixed;z-index:2147483000;width:" + S + "px;height:" + S + "px;padding:0;border-radius:50%;" +
        "background:#2a1445e6;color:#ffd27a;border:1.5px solid #ffd27a;font:700 19px/1 -apple-system,sans-serif;" +
        "display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px #0007;opacity:.65;" +
        "transition:opacity .5s,transform .15s;touch-action:none;-webkit-user-select:none;user-select:none;" +
        "-webkit-touch-callout:none;cursor:pointer;" + pos;
      function placer(x, y) {
        x = Math.max(0, Math.min(window.innerWidth - S, x)); y = Math.max(0, Math.min(window.innerHeight - S, y));
        a.style.left = x + "px"; a.style.top = y + "px"; a.style.right = "auto"; a.style.bottom = "auto";
        return { x: x, y: y };
      }
      try { var sv = JSON.parse(localStorage.getItem(cleStock)); if (sv && isFinite(sv.x) && isFinite(sv.y)) placer(sv.x, sv.y); } catch (e) {}
      var timer = null, fade = null, drag = false, bouge = false, sx = 0, sy = 0, ox = 0, oy = 0;
      function reveiller() {
        a.style.opacity = ".65"; clearTimeout(fade);
        fade = setTimeout(function () { a.style.opacity = ".25"; }, 4000);
      }
      ["touchstart", "mousedown", "click"].forEach(function (t) { a.addEventListener(t, function (e) { e.stopPropagation(); }); });
      a.addEventListener("pointerdown", function (e) {
        e.stopPropagation(); reveiller();
        var r = a.getBoundingClientRect(); ox = r.left; oy = r.top; sx = e.clientX; sy = e.clientY; bouge = false; drag = false;
        clearTimeout(timer);
        timer = setTimeout(function () {
          drag = true; a.style.transform = "scale(1.25)"; a.style.opacity = "1";
          try { a.setPointerCapture(e.pointerId); } catch (err) {}
        }, 500);
      });
      a.addEventListener("pointermove", function (e) {
        if (!drag) { if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 10) { clearTimeout(timer); bouge = true; } return; }
        e.preventDefault(); placer(ox + e.clientX - sx, oy + e.clientY - sy);
      });
      a.addEventListener("pointerup", function (e) {
        e.stopPropagation(); clearTimeout(timer); reveiller();
        if (drag) {
          drag = false; a.style.transform = "";
          var r = a.getBoundingClientRect();
          try { localStorage.setItem(cleStock, JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top) })); } catch (err) {}
          return;
        }
        if (!bouge) retourConfirmer();
      });
      a.addEventListener("pointercancel", function () { clearTimeout(timer); drag = false; a.style.transform = ""; });
      a.addEventListener("contextmenu", function (e) { e.preventDefault(); });
      document.body.appendChild(a);
      reveiller();
    } catch (e) {}
  }
  function retourAuto() {
    try {
      var chemin = location.pathname, cle = null;
      Object.keys(RETOUR_PAGES).forEach(function (k) { if (chemin.indexOf(k) !== -1) cle = k; });
      if (cle) retourAjouter(cle);
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", retourAuto); else retourAuto();

  // ——— Accord au féminin / masculin (ajout) : le genre d'un joueur est dans row.stats.genre ("f" ou "m") ———
  const BADGES_F = {
    chasseur: "Chasseuse de prime", veteran: "Vétérane", habitue: "Habituée du saloon", cube_survivant: "Survivante",
    postier: "Postière", messager: "Messagère Légendaire", fermier: "Fermière", eleveur: "Grande éleveuse", forain: "Foraine",
    grand_forain: "Grande foraine", roi_maneges: "Reine des manèges", lutin_postier: "Lutine postière", pere_noel: "Mère Noël",
    collectionneur: "Collectionneuse", genereux: "Généreuse", champion: "Championne", chercheur_or: "Chercheuse d'or",
    grand_terrassier: "Grande Terrassière", fouineur: "Fouineuse", maitre_objectifs: "Maîtresse des objectifs",
    chasseur_noel: "Chasseuse de Noël", citoyen: "Citoyenne du saloon", inventeur: "Inventrice", reactif: "Réactive",
    facteur_or: "Factrice en or", eleveur_legende: "Éleveuse de légende", duo_rival: "Grande rivale", duo_limier: "Fine limière", bille_roi: "Reine de la bille", bille_cle: "Maîtresse des clés", bille_malin: "Petite maligne", bille_archi: "Grande architecte"
  };
  const BADGES_M = { voltigeuse: "Voltigeur" };
  function nomBadge(id, genre) {
    const b = BADGES[id]; if (!b) return "";
    if (genre === "f" && BADGES_F[id]) return BADGES_F[id];
    if (genre === "m" && BADGES_M[id]) return BADGES_M[id];
    return b[1];
  }
  function genreDe(row) { const g = row && row.stats && row.stats.genre; return g === "f" || g === "m" ? g : null; }
  // ——— Badges donnés en dehors d'une victoire (Bille en tête) : rend la liste des nouveaux ———
  async function badges(ids) {
    const s = session();
    if (!s) return null;
    const rows = await sb("/players?select=id,badges,coins&id=eq." + s.id);
    if (!rows[0]) return null;
    const deja = (rows[0].badges || []).slice();
    const nouveaux = ids.filter(function (b) { return BADGES[b] && deja.indexOf(b) === -1; });
    if (!nouveaux.length) return [];
    // chaque badge gagné rapporte 10 pièces, comme partout dans le lanceur
    await sb("/players?id=eq." + s.id, { method: "PATCH", body: JSON.stringify({ badges: deja.concat(nouveaux), coins: (rows[0].coins || 0) + nouveaux.length * 10 }) });
    nouveaux.forEach(function (b) { evenement("🎖️", s.pseudo + " a gagné le badge " + BADGES[b][0] + " " + BADGES[b][1] + " !"); });
    return nouveaux;
  }
  // ——— Objets d'aide (ajout) : achetés dans la boutique, stockés dans row.stats.bonus[jeu][objet] ———
  function aideCompteurLire(g) { try { return parseInt(localStorage.getItem("mesjeux_aide_n_" + g)) || 0; } catch (e) { return 0; } }
  function aideCompteurRaz(g) { try { localStorage.removeItem("mesjeux_aide_n_" + g); } catch (e) {} }
  // quantités possédées pour un jeu : { indice: 3, pelle: 2 } (objet vide si rien ou si hors ligne)
  async function bonus(gameId) {
    const s = session(); if (!s) return {};
    try {
      const rows = await sb("/players?select=stats&id=eq." + s.id);
      return (((rows[0] || {}).stats || {}).bonus || {})[gameId] || {};
    } catch (e) { return {}; }
  }
  // consomme 1 objet : renvoie ce qu'il en reste (0, 1, 2…) ou -1 si le joueur n'en a plus / erreur
  async function utiliser(gameId, objet) {
    const s = session(); if (!s) return -1;
    try {
      const rows = await sb("/players?select=stats&id=eq." + s.id);
      const st = Object.assign({}, (rows[0] || {}).stats || {});
      const b = Object.assign({}, st.bonus || {}), j = Object.assign({}, b[gameId] || {});
      if (!(j[objet] > 0)) return -1;
      j[objet] -= 1; b[gameId] = j; st.bonus = b;
      await sb("/players?id=eq." + s.id, { method: "PATCH", body: JSON.stringify({ stats: st }) });
      try { localStorage.setItem("mesjeux_aide_n_" + gameId, String(aideCompteurLire(gameId) + 1)); } catch (e) {}
      return j[objet];
    } catch (e) { return -1; }
  }
  window.MesJeux = {
    award: award, session: session, villeEnvoi: villeEnvoi, defiDuJour: defiDuJour, evenement: evenement, badges: badges,
    bonus: bonus, utiliser: utiliser, BADGES: BADGES, nomBadge: nomBadge, genreDe: genreDe, weekId: weekId, daySeed: daySeed, today: today, retour: retourAjouter
  };
})();
