/* Jouer à deux — les règles des jeux (sans affichage).
   Une partie est un simple objet : { num, k, phase, premier, tour, t0, opt, e, gagnant, raison, suite }
   phase : 'options' (les joueurs choisissent), 'joue', 'fin' */
(function (racine) {
  'use strict';
  var autre = function (r) { return r === 'a' ? 'b' : 'a'; };
  var copie = function (x) { return JSON.parse(JSON.stringify(x)); };

  /* hasard reproductible : la même graine donne la même grille sur les deux téléphones */
  function hasard(a) {
    var h = function () { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; };
    return { h: h, mel: function (l) { var t = l.slice(); for (var i = t.length - 1; i > 0; i--) { var j = Math.floor(h() * (i + 1)), x = t[i]; t[i] = t[j]; t[j] = x; } return t; } };
  }
  var graine = function () { return 1 + Math.floor(Math.random() * 1e9); };

  // ——— Les 30 chats : chacun garde toujours la même tête ———
  var CHATS = (function () {
    var mel = hasard(11).mel;
    var paquet = function (poids) { var t = []; poids.forEach(function (n, i) { for (var k = 0; k < n; k++) t.push(i); }); return mel(t); };
    var N = [['Rouky', 'Tigrou', 'Carotte', 'Filou', 'Mimi'], ['Souris', 'Perle', 'Plume', 'Olive', 'Gribou'], ['Réglisse', 'Ombre', 'Minuit', 'Zouzou', 'Pacha'], ['Neige', 'Coton', 'Flocon', 'Nuage', 'Lune'], ['Vanille', 'Sésame', 'Biscuit', 'Miel', 'Cannelle'], ['Moka', 'Noisette', 'Caramel', 'Truffe', 'Pépin']];
    var l, sig;
    do {
      var v = { poil: paquet([5, 5, 5, 5, 5, 5]), motif: paquet([12, 9, 9]), yeux: paquet([10, 10, 10]), lun: paquet([19, 11]), tete: paquet([9, 5, 5, 6, 5]), cou: paquet([10, 7, 7, 6]), lan: paquet([18, 12]), mou: paquet([15, 15]), joue: paquet([18, 12]) };
      var vu = [0, 0, 0, 0, 0, 0]; sig = {};
      l = v.poil.map(function (c, i) { var x = { id: i, nom: N[c][vu[c]++] }; Object.keys(v).forEach(function (k) { x[k] = v[k][i]; }); sig[[x.poil, x.motif, x.yeux, x.lun, x.tete, x.cou].join()] = 1; return x; });
    } while (Object.keys(sig).length < 30);
    return l;
  })();
  /* 25 chats tirés au sort parmi les 30, sans ligne ni colonne « rangée » */
  function grilleChats(g) {
    var mel = hasard(g).mel, C = [0, 1, 2, 3, 4], l;
    var rangee = function (l) { return ['poil', 'tete', 'cou'].some(function (k) { return C.some(function (i) { return C.every(function (j) { return l[i * 5 + j][k] === l[i * 5][k]; }) || C.every(function (j) { return l[j * 5 + i][k] === l[i][k]; }); }); }); };
    do { l = mel(CHATS).slice(0, 25); } while (rangee(l));
    return l;
  }
  var est = function (k, v) { return function (x) { return x[k] === v; }; };
  var QUESTIONS = [
    ['Poil', [['roux', 'Roux ?', est('poil', 0)], ['gris', 'Gris ?', est('poil', 1)], ['noir', 'Noir ?', est('poil', 2)], ['blanc', 'Blanc ?', est('poil', 3)], ['creme', 'Crème ?', est('poil', 4)], ['marron', 'Marron ?', est('poil', 5)], ['raye', 'Rayé ?', est('motif', 1)], ['taches', 'Des taches ?', est('motif', 2)], ['uni', 'Tout uni ?', est('motif', 0)]]],
    ['Yeux', [['verts', 'Yeux verts ?', est('yeux', 0)], ['bleus', 'Yeux bleus ?', est('yeux', 1)], ['jaunes', 'Yeux jaunes ?', est('yeux', 2)], ['lunettes', 'Des lunettes ?', est('lun', 1)]]],
    ['Tête', [['chapeau', 'Un chapeau ?', est('tete', 1)], ['couronne', 'Une couronne ?', est('tete', 2)], ['fleur', 'Une fleur ?', est('tete', 3)], ['bonnet', 'Un bonnet ?', est('tete', 4)], ['tete0', 'Rien sur la tête ?', est('tete', 0)]]],
    ['Cou', [['noeud', 'Un nœud ?', est('cou', 1)], ['grelot', 'Un grelot ?', est('cou', 2)], ['echarpe', 'Une écharpe ?', est('cou', 3)], ['cou0', 'Rien au cou ?', est('cou', 0)]]],
    ['Visage', [['langue', 'Tire la langue ?', est('lan', 1)], ['moustaches', 'Des moustaches ?', est('mou', 1)], ['joues', 'Joues roses ?', est('joue', 1)]]]
  ];
  var question = function (id) { var r = null; QUESTIONS.forEach(function (o) { o[1].forEach(function (q) { if (q[0] === id) r = q; }); }); return r; };

  var FARWEST = ['🌵', '🐴', '🤠', '⭐', '🥾', '🎻', '🪶', '🔔', '🦅', '🐍', '🌄', '🔥', '💰', '🗺️', '🎩', '🐂', '🥞', '🦂'];
  var LIGNES3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

  function ligneMorpion(g) { return LIGNES3.filter(function (l) { return g[l[0]] && g[l[0]] === g[l[1]] && g[l[0]] === g[l[2]]; })[0] || null; }
  /* p4 : 7 colonnes, chacune une liste de bas en haut */
  function ligneP4(cols) {
    var v = function (c, r) { return (cols[c] || [])[r]; }, D = [[1, 0], [0, 1], [1, 1], [1, -1]];
    for (var c = 0; c < 7; c++) for (var r = 0; r < 6; r++) {
      var p = v(c, r); if (!p) continue;
      for (var d = 0; d < 4; d++) { var ok = true, l = []; for (var k = 0; k < 4; k++) { var x = c + D[d][0] * k, y = r + D[d][1] * k; if (y < 0 || v(x, y) !== p) { ok = false; break; } l.push(x + '-' + y); } if (ok) return { p: p, l: l }; }
    }
    return null;
  }

  var JEUX = {
    p4: {
      nom: 'Puissance 4', ic: '🔴', sorte: 'chacun son tour',
      regle: 'Aligne quatre lanternes de ta couleur.',
      /* chacun choisit la couleur de ses pions : le premier qui choisit une couleur la garde */
      options: [{ id: 'coul', unique: true, titre: 'La couleur de tes pions', l: [['jaune', 'Jaune', '#ffe03a'], ['orange', 'Orange', '#ff8a1f'], ['rouge', 'Rouge', '#f23b3b'], ['rose', 'Rose', '#ff9ad5'], ['fuchsia', 'Fuchsia', '#ff2fa0'], ['violet', 'Violet', '#9a5bff'], ['lavande', 'Lavande', '#cdb8ff'], ['bleu', 'Bleu', '#2f7bff'], ['ciel', 'Bleu ciel', '#7fd0ff'], ['turquoise', 'Turquoise', '#1fd6c4'], ['menthe', 'Menthe', '#b4f5d0'], ['vert', 'Vert', '#2fbf4a'], ['citron', 'Citron vert', '#b6f02e'], ['peche', 'Pêche', '#ffc59a'], ['corail', 'Corail', '#ff7361'], ['chocolat', 'Chocolat', '#a9673a'], ['argent', 'Argent', '#9aa7b8'], ['blanc', 'Blanc', '#ffffff']] }],
      debut: function () { return { cols: [[], [], [], [], [], [], []], der: null }; },
      jouer: function (j, r, c) {
        var e = j.e; if (!(c >= 0 && c < 7) || e.cols[c].length > 5) return false;
        e.cols[c].push(r); e.der = c + '-' + (e.cols[c].length - 1);
        if (ligneP4(e.cols)) fin(j, r); else if (e.cols.every(function (x) { return x.length === 6; })) fin(j, 'nul'); else suivant(j);
        return true;
      }
    },
    morpion: {
      nom: 'Morpion', ic: '❌', sorte: 'chacun son tour',
      regle: 'Trois signes alignés, et la manche est gagnée.',
      options: [
        { id: 'signe', unique: true, titre: 'Ton signe', l: [['🌵', '🌵'], ['⭐', '⭐'], ['🐾', '🐾'], ['🌸', '🌸'], ['🍕', '🍕'], ['🦋', '🦋'], ['👑', '👑'], ['🍀', '🍀'], ['⚡', '⚡']] },
        { id: 'but', titre: 'Combien de manches à gagner ?', l: [[1, '1 manche'], [2, '2 manches'], [3, '3 manches']] }
      ],
      debut: function (o) { return { g: [0, 0, 0, 0, 0, 0, 0, 0, 0], but: o.but || 1, m: { a: 0, b: 0 }, n: 1, mot: '' }; },
      jouer: function (j, r, c) {
        var e = j.e; if (!(c >= 0 && c < 9) || e.g[c] || e.pause) return false;
        e.g[c] = r; e.mot = '';
        if (ligneMorpion(e.g)) { e.m[r]++; if (e.m[r] >= e.but) fin(j, r); else e.pause = r; }
        else if (e.g.every(function (x) { return x; })) e.pause = 'nul';
        else suivant(j);
        return true;
      },
      /* après une manche : on efface la grille, et c'est l'autre qui commence */
      apres: function (j) { var e = j.e; if (!e.pause) return false; e.g = [0, 0, 0, 0, 0, 0, 0, 0, 0]; e.pause = null; e.n++; j.tour = e.n % 2 ? j.premier : autre(j.premier); return true; }
    },
    memory: {
      nom: 'Memory', ic: '🃏', sorte: 'les paires',
      regle: 'Une paire trouvée, et tu rejoues.',
      options: [{ id: 'n', titre: 'Combien de cartes ?', l: [[16, '16 cartes'], [24, '24 cartes'], [36, '36 cartes']] }],
      debut: function (o) { var h = hasard(graine()), n = (o.n || 16) / 2, f = h.mel(FARWEST).slice(0, n); return { c: h.mel(f.concat(f)), q: {}, v: [] }; },
      jouer: function (j, r, i) {
        var e = j.e; if (!(i >= 0 && i < e.c.length) || e.q[i] || e.v.indexOf(i) >= 0 || e.v.length > 1) return false;
        e.v.push(i);
        if (e.v.length === 2) {
          if (e.c[e.v[0]] === e.c[e.v[1]]) {
            e.q[e.v[0]] = r; e.q[e.v[1]] = r; e.v = []; e.der = 'paire';
            var p = points(e); if ((p.a + p.b) * 2 === e.c.length) fin(j, p.a === p.b ? 'nul' : p.a > p.b ? 'a' : 'b'); else j.t0 = null;
          } else e.pause = true;
        }
        return true;
      },
      apres: function (j) { var e = j.e; if (!e.pause) return false; e.v = []; e.pause = null; suivant(j); return true; },
      passer: function (j) { j.e.v = []; }
    },
    chat: {
      nom: 'Quel chat est-ce ?', ic: '🐈', sorte: 'les questions',
      regle: 'Pose des questions pour trouver le chat secret de l\'autre.',
      /* chacun choisit son chat secret ; on commence quand les deux sont prêts */
      debut: function () { return { g: graine(), s: { a: null, b: null }, q: { a: [], b: [] }, choix: true, mot: null, att: null }; },
      secret: function (j, r, id) {
        var e = j.e; if (!e.choix || e.s[r] != null) return false;
        if (!grilleChats(e.g).some(function (x) { return x.id === id; })) return false;
        e.s[r] = id; if (e.s.a != null && e.s.b != null) { e.choix = false; j.t0 = null; } return true;
      },
      /* temps écoulé pendant le choix : le jeu tire au sort pour celui qui n'a pas choisi */
      auSort: function (j) { var e = j.e, l = grilleChats(e.g); if (!e.choix) return false; ['a', 'b'].forEach(function (r) { if (e.s[r] == null) e.s[r] = l[Math.floor(Math.random() * 25)].id; }); e.choix = false; j.t0 = null; return true; },
      verite: function (e) { return question(e.att.q)[2](CHATS[e.s[autre(e.att.r)]]) ? 1 : 0; },
      noter: function (j) { var e = j.e, o = this.verite(e); e.q[e.att.r].push([e.att.q, o]); e.mot = { r: e.att.r, q: e.att.q, o: o }; e.att = null; j.t0 = null; },
      /* temps écoulé sans réponse : le jeu répond à sa place, et c'est à lui de jouer */
      passer: function (j) { if (!j.e.att) return false; this.noter(j); return true; },
      jouer: function (j, r, c) {
        var e = j.e; if (e.choix || !c) return false;
        /* on m'a posé une question : je réponds d'abord, en regardant mon chat (le jeu refuse une mauvaise réponse) */
        if (e.att) { if (c.rep == null || (c.rep ? 1 : 0) !== this.verite(e)) return false; this.noter(j); return true; }
        var S = CHATS[e.s[autre(r)]];
        if (c.q) { if (!question(c.q) || e.q[r].some(function (x) { return x[0] === c.q; })) return false; e.att = { r: r, q: c.q }; e.mot = null; suivant(j); return true; }
        if (c.nom == null || !CHATS[c.nom]) return false;
        if (S.id === c.nom) fin(j, r); else { e.mot = { r: r, faux: c.nom }; suivant(j); }
        return true;
      }
    }
  };
  function points(e) { var p = { a: 0, b: 0 }; Object.keys(e.q).forEach(function (k) { p[e.q[k]] += 0.5; }); return p; }
  function suivant(j) { j.tour = autre(j.tour); j.t0 = null; }
  function fin(j, g, raison) { j.phase = 'fin'; j.gagnant = g; j.raison = raison || ''; j.suite = {}; }

  /* t0 = null veut dire « le chronomètre repart » : l'affichage y met l'heure du serveur au moment d'envoyer */
  function creer(k, num, premier) {
    var J = JEUX[k], j = { num: num, k: k, premier: premier, tour: premier, t0: null, opt: { a: {}, b: {} }, c: {}, gagnant: null, raison: '', suite: {} };
    if (J.options) { j.phase = 'options'; j.e = null; } else { j.phase = 'joue'; j.e = J.debut({}, j); }
    return j;
  }
  /* les réglages : un choix « unique » (couleur, signe) va au premier qui le prend ;
     pour les autres (manches, cartes), si les joueurs ne sont pas d'accord, le jeu tire au sort entre les deux */
  function choisir(j, r, id, v) {
    var J = JEUX[j.k], o = J.options && J.options.filter(function (x) { return x.id === id; })[0];
    if (j.phase !== 'options' || !o || !o.l.some(function (x) { return x[0] === v; })) return null;
    if (o.unique && j.opt[autre(r)][id] === v) return null;
    var n = copie(j); n.opt[r][id] = v;
    return ['a', 'b'].every(function (q) { return J.options.every(function (x) { return n.opt[q][x.id] != null; }); }) ? lancer(n) : n;
  }
  function lancer(j) {
    if (j.phase !== 'options') return null;
    var J = JEUX[j.k], n = copie(j), pif = function (l) { return l[Math.floor(Math.random() * l.length)]; };
    J.options.forEach(function (o) {
      var a = n.opt.a[o.id], b = n.opt.b[o.id], noms = o.l.map(function (x) { return x[0]; });
      if (o.unique) {
        if (a == null) a = pif(noms.filter(function (x) { return x !== b; }));
        if (b == null) b = pif(noms.filter(function (x) { return x !== a; }));
        n.c[o.id] = { a: a, b: b };
      } else if (o.perso) n.c[o.id] = { a: a == null ? pif(noms) : a, b: b == null ? pif(noms) : b };   // chacun le sien
      else n.c[o.id] = a == null ? (b == null ? noms[0] : b) : b == null ? a : pif([a, b]);
    });
    n.phase = 'joue'; n.e = J.debut(n.c, n); n.t0 = null; return n;
  }
  /* libre : les deux joueurs peuvent jouer en même temps (réponses secrètes, mots mêlés…) */
  function libre(j) { var J = JEUX[j.k]; return j.phase === 'joue' && !!J.libre && !!J.libre(j); }
  /* le temps pour jouer, en millisecondes : 30 secondes, sauf quand il faut écrire ou chercher longtemps */
  function duree(j) { var J = JEUX[j.k]; return 1000 * (j.phase === 'joue' && J.duree ? J.duree(j) : j.phase === 'options' && J.tempsChoix ? J.tempsChoix : 30); }
  function score(j, r) { var J = JEUX[j.k]; return j.e && J.score ? J.score(j, r) : null; }
  function jouer(j, r, coup) { if (j.phase !== 'joue' || (j.tour !== r && !libre(j))) return null; var n = copie(j); return JEUX[j.k].jouer(n, r, coup) ? n : null; }
  function secret(j, r, id) { var n = copie(j); return j.phase === 'joue' && JEUX[j.k].secret && JEUX[j.k].secret(n, r, id) ? n : null; }
  function apres(j) { var J = JEUX[j.k], n = copie(j); if (!J.apres || !J.apres(n)) return null; n.t0 = null; return n; }
  function passer(j) {
    if (j.phase !== 'joue') return null; var J = JEUX[j.k], n = copie(j);
    if (n.e.choix) return J.auSort(n) ? n : null;
    if (J.passer && J.passer(n)) return n; n.e.mot = n.k === 'morpion' ? '' : null; suivant(n); n.passe = (n.passe || 0) + 1; return n;
  }
  /* avant le début (les réglages), on est encore entre deux jeux : personne ne gagne, personne ne perd */
  function abandon(j, r) { var n = copie(j); if (n.phase === 'options') { fin(n, 'nul', 'avant'); return n; } fin(n, JEUX[j.k].finDit ? 'nul' : autre(r), 'abandon'); return n; }

  racine.Deux = { JEUX: JEUX, CHATS: CHATS, QUESTIONS: QUESTIONS, question: question, grilleChats: grilleChats, ligneP4: ligneP4, ligneMorpion: ligneMorpion, points: points, autre: autre,
    libre: libre, duree: duree, score: score, outils: { fin: fin, suivant: suivant, hasard: hasard, graine: graine, copie: copie },
    creer: creer, choisir: choisir, lancer: lancer, jouer: jouer, secret: secret, apres: apres, passer: passer, abandon: abandon };
  if (typeof module !== 'undefined') module.exports = racine.Deux;
})(typeof window !== 'undefined' ? window : globalThis);
