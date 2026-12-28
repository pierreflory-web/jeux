/* Jouer à deux — petits chevaux, dessine et devine, l'histoire à deux, bataille de pâtissiers, Painting Further Away.
   Mêmes règles d'écriture que jeux2.js. */
(function (racine) {
  'use strict';
  const D = racine.Deux, { fin, suivant, hasard, graine } = D.outils, autre = D.autre, JEUX = D.JEUX;
  const pif = n => Math.floor(Math.random() * n), mel = l => hasard(graine()).mel(l), les2 = o => o.a != null && o.b != null;
  const net = t => String(t).toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, ' ').trim().replace(/^(un|une|des|du|de la|le|la|les|l|de l)\s+/, '').replace(/ /g, '');
  const texte = (t, n) => String(t == null ? '' : t).replace(/\s+/g, ' ').trim().slice(0, n);

  // ——— Les petits chevaux : -1 à l'écurie, 0 à 31 autour du pré, 32 à 34 l'escalier, 35 arrivé ———
  const ROBES = [['#ff5a5a', 'Rouge'], ['#ff9d3c', 'Orange'], ['#ffd93d', 'Jaune'], ['#4fd06b', 'Vert'], ['#6fe3cf', 'Menthe'], ['#4d9bff', 'Bleu'], ['#a274ff', 'Violet'], ['#ff8ac9', 'Rose'], ['#ffffff', 'Blanc'], ['#b57a4c', 'Chocolat']];
  const place = (p, r) => (p + (r === 'b' ? 16 : 0)) % 32, dehors = p => p >= 0 && p < 32;
  JEUX.chevaux = {
    nom: 'Les petits chevaux', ic: '🐎', sorte: 'au dé', tempsChoix: 60, regle: 'Fais un 6 pour sortir, et ramène tous tes chevaux.', teinte: ['#bfe8ff', '#23264d', '#ffffff', '#23264d'],
    options: [{ id: 'nb', titre: 'Combien de chevaux chacun ?', l: [[2, '2 chevaux'], [4, '4 chevaux']] }, { id: 'robe', titre: 'La couleur de tes chevaux', unique: true, l: ROBES.map((c, i) => [i, c[1], c[0]]) }, { id: 'crin', titre: 'Leur crinière', perso: true, l: ROBES.map((c, i) => [i, c[1], c[0]]) }],
    ROBES, place, debut(o) { const h = () => Array(o.nb || 2).fill(-1); return { h: { a: h(), b: h() }, d: null, peut: [], dodo: { a: 0, b: 0 }, mot: null }; }, score: (j, r) => '🏆 ' + j.e.h[r].filter(p => p > 34).length + '/' + j.e.h[r].length,
    /* celui qui dort passe son tour */
    apresTour(j, r) { const e = j.e, k = autre(r); if (e.dodo[k]) { e.dodo[k] = 0; e.mot.dort = k; j.t0 = null; } else suivant(j); },
    jouer(j, r, c) {
      const e = j.e; if (!c) return false;
      if (c === 'de') {
        if (e.peut.length) return false; const d = 1 + pif(6), l = e.h[r].map((p, n) => n).filter(n => e.h[r][n] < 0 ? d === 6 : e.h[r][n] < 35), dif = l.filter((n, i) => l.findIndex(m => e.h[r][m] === e.h[r][n]) === i);
        e.d = d; if (!dif.length) { e.mot = { r, d, quoi: 'rien' }; this.apresTour(j, r); } else if (dif.length > 1) { e.peut = dif; e.mot = { r, d, quoi: 'choix' }; j.t0 = null; } else this.bouger(j, r, dif[0]);
        return true;
      }
      if (!e.peut.includes(c.ch)) return false; this.bouger(j, r, c.ch); return true;
    },
    bouger(j, r, n) {
      const e = j.e, k = autre(r), h = e.h, d = e.d; let rejoue = d === 6, quoi = 'avance', p = h[r][n] < 0 ? 0 : Math.min(35, h[r][n] + d); if (h[r][n] < 0) quoi = 'sort'; e.peut = [];
      if (p < 32) {
        const c = p % 16;
        if (c === 2) { p += 3; quoi = 'carotte'; }
        if (c === 4) { e.dodo[r] = 1; rejoue = false; quoi = 'sieste'; }
        if (c === 6) { rejoue = true; quoi = 'relance'; }
        if (c === 8) quoi = 'abri';
        if (c === 10) { p -= 2; quoi = 'plouf'; }
        if (c === 12) { const a = h[k].filter(dehors); if (a.length) { const q = Math.max(...a), m = h[k].indexOf(q), ici = place(p, r), la = place(q, k); h[k][m] = (ici + (k === 'b' ? 16 : 0)) % 32; p = (la + (r === 'b' ? 16 : 0)) % 32; quoi = 'echange'; } else quoi = 'personne'; }
        if (c === 14) { const t = pif(3), x = h[r].findIndex((q, i) => i !== n && q < 0); if (t === 0) { p = Math.min(35, p + 4); quoi = 'bond'; } else if (t === 1 && x >= 0) { h[r][x] = 0; quoi = 'renfort'; } else { rejoue = true; quoi = 'cadeau'; } }
      }
      h[r][n] = p; if (p > 34) quoi = 'arrive'; let renvoi = 0;
      if (p < 32 && p % 16 !== 8) h[k] = h[k].map(q => dehors(q) && place(q, k) === place(p, r) ? (renvoi++, -1) : q);
      e.mot = { r, d, quoi, renvoi, n };
      if (h[r].every(q => q > 34)) fin(j, r); else if (rejoue) { e.mot.rejoue = 1; j.t0 = null; } else this.apresTour(j, r);
    },
    passer(j) { return this.jouer(j, j.tour, j.e.peut.length ? { ch: j.e.peut[0] } : 'de'); }
  };

  // ——— Dessine et devine : 6 dessins, chacun son tour, on gagne ensemble ———
  const MOTS = 'un cactus,une fusée,un parapluie,un escargot,une guitare,un chat,une maison,un soleil,un bateau,une fleur,un arbre,une voiture,un poisson,un bonhomme de neige,un serpent,une pizza,un chapeau,des lunettes,un avion,une étoile,un gâteau,une banane,un fantôme,un château,une couronne,un vélo,une clé,un papillon,un nuage,une pomme,un robot,une araignée,un ballon,une échelle,un train,une tortue,un champignon,une bougie,un hibou,une chaussure,un éléphant,une glace,un cheval,une carotte,un sapin,une montagne,une baleine,un cadeau,une tente,un volcan,un crabe,une girafe,un livre,une télévision,un igloo,un pirate,une sirène,une licorne,un arc-en-ciel,un moulin'.split(',');
  JEUX.dessine = {
    nom: 'Dessine et devine', ic: '🎨', sorte: 'ensemble', regle: 'L\'un dessine, l\'autre devine. Puis on échange !', teinte: ['#bcd4ff', '#17254d', '#eef4ff', '#17254d'],
    MOTS, debut: () => ({ l: mel(MOTS.map((_, i) => i)).slice(0, 6), i: 0, n: 0, t: [], prop: [] }), libre: () => true, duree: () => 90, pauseMs: 4000, score: j => j.e.n + '/6',
    jouer(j, r, c) {
      const e = j.e; if (e.pause || !c) return false;
      if (j.tour === r) { if (!Array.isArray(c.t) || c.t.length > 400) return false; e.t = c.t; return true; }
      const x = texte(c.rep, 40); if (!net(x)) return false;
      if (net(x) === net(MOTS[e.l[e.i]])) { e.n++; e.pause = 1; e.res = 'ok'; j.t0 = null; } else e.prop = e.prop.concat(x).slice(-3); return true;
    },
    apres(j) { const e = j.e; if (!e.pause) return false; e.pause = null; if (e.i >= 5) { fin(j, 'nul'); return true; } e.i++; e.t = []; e.prop = []; e.res = null; suivant(j); return true; },
    passer(j) { j.e.pause = 1; j.e.res = 'temps'; j.t0 = null; return true; },
    finDit: e => [(e.n >= 4 ? '🎉 ' : '') + e.n + (e.n > 1 ? ' dessins trouvés' : ' dessin trouvé') + ' sur 6 !', 'Vous jouez ensemble.']
  };

  // ——— L'histoire à deux ———
  JEUX.histoire = {
    nom: 'L\'histoire à deux', ic: '📖', sorte: 'ensemble', regle: 'Écrivez une histoire, une phrase chacun.', teinte: ['#d7e6ee', '#1d3140', '#ffffff', '#1d3140'],
    debut: () => ({ l: [], etape: 'ecrire', titre: '', pub: { a: null, b: null } }), libre: j => j.e.etape === 'relire', duree: j => j.e.etape === 'relire' ? 300 : 180, score: (j, r) => j.e.l.filter(x => x.r === r).length + ' 🖋️',
    jouer(j, r, c) {
      const e = j.e; if (!c) return false;
      if (e.etape === 'ecrire') {
        if (c.finir) { if (e.l.length < 2) return false; e.etape = 'relire'; e.pub = { a: null, b: null }; j.t0 = null; return true; }
        const t = texte(c.phrase, 200); if (!t) return false; e.l.push({ r, t }); if (e.l.length >= 80) { e.etape = 'relire'; j.t0 = null; } else suivant(j); return true;
      }
      if (c.retour) { e.etape = 'ecrire'; e.pub = { a: null, b: null }; j.t0 = null; return true; }
      if (c.pub === 0) { fin(j, 'nul'); return true; }
      if (c.pub !== 1 || e.pub[r]) return false; if (!e.pub[autre(r)]) e.titre = texte(c.titre, 40) || 'Notre histoire'; e.pub[r] = 1; if (e.pub.a && e.pub.b) { e.publie = 1; fin(j, 'nul'); } return true;
    },
    passer(j) { if (j.e.etape === 'relire') { fin(j, 'nul'); return true; } return false; },
    finDit: e => e.publie ? ['📖 ' + e.titre, 'Votre histoire est rangée dans l\'Historique !'] : ['📖 Fin de l\'histoire', 'Elle n\'a pas été publiée.'],
    souvenir: e => e.publie ? { titre: e.titre, l: e.l } : null
  };

  // ——— Bataille de pâtissiers : g = { etages, gateau, creme, coulis, fruits: [], bonbons: [], dessus } ———
  const R = racine.Gateau.R, rayon = k => R.find(x => x[0] === k)[2], MULTI = ['fruits', 'bonbons'];
  const peutOter = c => { const m = /^(\w+):(\d+)$/.exec(c), q = m && R.find(x => x[0] === m[1]); return !!q && m[1] !== 'etages' && !!q[2][+m[2]] && !['Aucun', 'Rien'].includes(q[2][+m[2]][0]); };
  const bonGateau = (g, moins) => !!g && R.every(([k, , l]) => { const ok = i => Number.isInteger(i) && i >= 0 && i < l.length && !moins.includes(k + ':' + i); return MULTI.includes(k) ? Array.isArray(g[k]) && g[k].length <= 3 && new Set(g[k]).size === g[k].length && g[k].every(ok) : ok(g[k]); });
  const simple = moins => { const un = k => rayon(k).findIndex((_, i) => !moins.includes(k + ':' + i)); return { etages: 1, gateau: un('gateau'), creme: un('creme'), coulis: 0, fruits: [], bonbons: [], dessus: 0 }; };
  JEUX.gateau = {
    nom: 'Bataille de pâtissiers', ic: '🧁', sorte: 'les votes', regle: 'Enlève 3 ingrédients à l\'autre, puis fais le plus beau gâteau.', teinte: ['#ffe6c9', '#4a2416', '#fff7ec', '#a83232'],
    simple, peutOter, debut: () => ({ etape: 'enlever', m: { a: null, b: null }, g: { a: null, b: null } }), libre: () => true, duree: j => j.e.etape === 'enlever' ? 90 : 300, score: (j, r) => j.e.etape === 'enlever' ? (j.e.m[r] ? '✓' : '…') : j.e.g[r] ? '🎂' : '👩‍🍳',
    jouer(j, r, c) {
      const e = j.e; if (!c) return false;
      if (e.etape === 'enlever') { if (e.m[r] || !Array.isArray(c.moins) || c.moins.length !== 3 || new Set(c.moins).size !== 3 || !c.moins.every(peutOter)) return false; e.m[r] = c.moins; if (les2(e.m)) { e.etape = 'cuisine'; j.t0 = null; } return true; }
      if (e.g[r] || !bonGateau(c.g, e.m[autre(r)])) return false; e.g[r] = Object.fromEntries(R.map(([k]) => [k, c.g[k]])); if (les2(e.g)) fin(j, 'nul'); return true;
    },
    auHasard() { const l = []; while (l.length < 3) { const q = R[1 + pif(6)], c = q[0] + ':' + pif(q[2].length); if (peutOter(c) && !l.includes(c)) l.push(c); } return l; },
    passer(j) { const e = j.e; if (e.etape === 'enlever') { ['a', 'b'].forEach(r => { if (!e.m[r]) e.m[r] = this.auHasard(); }); e.etape = 'cuisine'; j.t0 = null; return true; } ['a', 'b'].forEach(r => { if (!e.g[r]) e.g[r] = simple(e.m[autre(r)]); }); fin(j, 'nul'); return true; },
    finDit: () => ['🧁 Vos gâteaux sont prêts !', 'Les autres joueurs votent dans l\'Historique pendant 24 heures.'], souvenir: e => e.g && les2(e.g) ? { g: e.g } : null
  };

  // ——— Painting Further Away : chaque téléphone peint chez lui et montre sa peinture à l'autre (voir peinture.js) ———
  JEUX.peinture = {
    nom: 'Painting Further Away', ic: '🖌️', sorte: 'en même temps', regle: 'Sors de ta zone, fais une boucle et reviens. Le plus de terrain gagne !', teinte: ['#1b1f3b', '#ffffff', '#282d54', '#ffd23f'],
    DUREE: 93, marge: 7, debut: () => ({ etape: 'choix', av: { a: null, b: null } }), libre: () => true, duree: j => j.e.etape === 'choix' ? 60 : 100, score: (j, r) => j.e.pct ? j.e.pct[r] + ' %' : '',
    jouer(j, r, c) {
      const e = j.e; if (!c) return false;
      if (e.etape === 'choix') { const a = texte(c.av, 20); if (!a || e.av[r] || e.av[autre(r)] === a) return false; e.av[r] = a; if (les2(e.av)) { e.etape = 'jeu'; j.t0 = null; } return true; }
      const f = c.fin; if (!f || ![f.a, f.b].every(x => Number.isFinite(x) && x >= 0 && x <= 100)) return false; e.pct = { a: f.a, b: f.b }; fin(j, f.a === f.b ? 'nul' : f.a > f.b ? 'a' : 'b'); return true;
    },
    passer(j) { const e = j.e; if (e.etape === 'choix') { ['a', 'b'].forEach(r => { if (!e.av[r]) e.av[r] = ['tomate', 'lagon', 'menthe'].find(x => x !== e.av[autre(r)]); }); e.etape = 'jeu'; j.t0 = null; } else fin(j, 'nul'); return true; }
  };

  // ——— La tour de l'oiseau : chacun sur son téléphone, les mêmes cubes ; le premier qui perd ses 3 cœurs a perdu (voir oiseau.js) ———
  JEUX.oiseau = {
    nom: 'La tour de l\'oiseau', ic: '🐦', sorte: 'en même temps', regle: 'Envole-toi quand le cube arrive, et pose-toi dessus.', teinte: ['#2b1a66', '#fff7e8', '#4a2f8f', '#ffd27a'],
    sansChrono: true, debut: () => ({ s: graine() }), libre: () => true, duree: () => 900, score: () => '',
    /* c.perdu : celui qui n'a plus de cœur le dit, avec les deux tours */
    jouer(j, r, c) { const f = c && c.perdu; if (!f || ![f.a, f.b].every(x => Number.isInteger(x) && x >= 0)) return false; j.e.n = { a: f.a, b: f.b }; fin(j, autre(r)); return true; },
    passer(j) { fin(j, 'nul'); return true; }
  };

  // ——— La fusée : même principe que La tour de l'oiseau, avec les mêmes étoiles filantes pour les deux (voir fusee.js) ———
  JEUX.fusee = Object.assign({}, JEUX.oiseau, { nom: 'La fusée', ic: '🚀', regle: 'Évite les étoiles filantes !', teinte: ['#1a1240', '#fff7e8', '#3a2a86', '#ffd27a'] });

  // ——— La course de billes : le même terrain pour les deux, la première bille arrivée gagne (voir bille.js) ———
  /* points : 10 pour l'arrivée, ceux des pièces traversées (30 au plus), et la rapidité : 30 au départ, 1 de moins toutes les 3 secondes */
  JEUX.bille = {
    nom: 'La course de billes', ic: '🔮', sorte: 'en même temps', regle: 'Un beau circuit, et vite ! Le plus de points gagne.', teinte: ['#ffd3de', '#232c63', '#ffffff', '#ffc83d'],
    SURSIS: 60, MAXI: 30, vite: s => Math.max(0, 30 - Math.floor(s / 3)),
    sansChrono: true, debut: () => ({ s: graine(), f: { a: null, b: null } }), libre: () => true, duree: () => 900, score: (j, r) => { const f = j.e && j.e.f && j.e.f[r]; return f ? f.t + ' pts' : ''; },
    /* c.perdu : { s: secondes, p: points des pièces } quand ma bille arrive ; { trop: 'a' ou 'b' } quand le temps de l'autre, ou le mien, est écoulé */
    jouer(j, r, c) {
      const e = j.e, m = c && c.perdu; if (!m) return false; if (!e.f) e.f = { a: null, b: null };
      if (m.trop) { const q = m.trop; if ((q !== 'a' && q !== 'b') || e.f[q] || !e.f[autre(q)]) return false; e.f[q] = { s: 0, p: 0, v: 0, t: 0 }; }
      else { if (e.f[r] || !Number.isInteger(m.s) || m.s < 1 || m.s > 3600 || !Number.isInteger(m.p) || m.p < 0) return false; const p = Math.min(this.MAXI, m.p), v = this.vite(m.s); e.f[r] = { s: m.s, p, v, t: 10 + p + v }; }
      if (les2(e.f)) this.compter(j); return true;
    },
    compter(j) { const f = j.e.f, a = f.a ? f.a.t : 0, b = f.b ? f.b.t : 0; fin(j, a === b ? 'nul' : a > b ? 'a' : 'b'); },
    passer(j) { if (!j.e.f) j.e.f = { a: null, b: null }; this.compter(j); return true; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
