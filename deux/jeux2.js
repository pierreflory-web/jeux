/* Jouer à deux — les règles des autres jeux (sans affichage). À charger après regles.js.
   jouer(j, r, c) change j et renvoie vrai si le coup est permis. t0 = null relance le chronomètre. */
(function (racine) {
  'use strict';
  const D = racine.Deux || require('./regles.js'), { fin, suivant, hasard, graine } = D.outils, autre = D.autre, JEUX = D.JEUX;
  const deux = f => ({ a: f(), b: f() }), pif = n => Math.floor(Math.random() * n), mel = l => hasard(graine()).mel(l);
  const plus = (j, p) => fin(j, p.a === p.b ? 'nul' : p.a > p.b ? 'a' : 'b');
  const les2 = o => o.a != null && o.b != null;
  const net = t => String(t).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
  const texte = (t, n) => String(t == null ? '' : t).replace(/\s+/g, ' ').trim().slice(0, n);
  const NIVEAU = { id: 'niv', titre: 'Quelle difficulté ?', l: [[0, '😊 Facile'], [1, '🤔 Moyen'], [2, '🤯 Difficile']] };

  // ——— Petits carrés ———
  JEUX.carres = {
    nom: 'Petits carrés', ic: '🟦', sorte: 'les traits', regle: 'Ferme un carré : il est à toi, et tu rejoues.', teinte: ['#fbe3ee', '#4b1235', '#ffffff', '#c2347f'],
    debut: () => ({ t: {}, q: {} }), score: (j, r) => Object.values(j.e.q).filter(x => x === r).length,
    jouer(j, r, k) {
      const e = j.e, m = /^([hv])(\d)(\d)$/.exec(k); if (!m || e.t[k] || +m[2] > (m[1] === 'h' ? 5 : 4) || +m[3] > (m[1] === 'h' ? 4 : 5)) return false;
      e.t[k] = r; e.der = k; let g = 0;
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (!e.q['' + y + x] && e.t['h' + y + x] && e.t['h' + (y + 1) + x] && e.t['v' + y + x] && e.t['v' + y + (x + 1)]) { e.q['' + y + x] = r; g++; }
      if (Object.keys(e.q).length === 25) plus(j, { a: this.score(j, 'a'), b: this.score(j, 'b') }); else if (g) j.t0 = null; else suivant(j);
      return true;
    }
  };

  // ——— Reversi ———
  const retourne = (g, i, r) => {
    if (g[i]) return []; const x = i % 8, y = Math.floor(i / 8), o = autre(r); let t = [];
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { let u = x + a, w = y + b; const l = []; while (u >= 0 && u < 8 && w >= 0 && w < 8 && g[w * 8 + u] === o) { l.push(w * 8 + u); u += a; w += b; } if (l.length && u >= 0 && u < 8 && w >= 0 && w < 8 && g[w * 8 + u] === r) t = t.concat(l); }
    return t;
  };
  const peutR = (g, r) => g.some((_, i) => retourne(g, i, r).length);
  JEUX.reversi = {
    nom: 'Reversi', ic: '🌗', sorte: 'réflexion', regle: 'Coince les pions de l\'autre entre deux des tiens : ils prennent ta couleur. À la fin, le plus de pions gagne.', teinte: ['#0d3b66', '#ffffff', '#12508a', '#ffd166'],
    options: [{ id: 'pion', titre: 'La couleur de tes pions', unique: true, l: [['rose', 'Rose', '#ff9ccb'], ['jaune', 'Jaune', '#ffd84a'], ['rouge', 'Rouge', '#e3202f'], ['bleu', 'Bleu', '#2f6bff'], ['vert', 'Vert', '#7ee04a']] }],
    /* une partie commencée avant ce choix n'a pas de couleurs : jaune et rose */
    mot: (j, r) => ((j.c || {}).pion || { a: 'jaune', b: 'rose' })[r], teint(j, r) { const m = this.mot(j, r); return this.options[0].l.find(x => x[0] === m)[2]; },
    retourne, debut() { const g = Array(64).fill(0); g[27] = g[36] = 'b'; g[28] = g[35] = 'a'; return { g, pris: [], der: -1 }; }, score: (j, r) => j.e.g.filter(x => x === r).length,
    jouer(j, r, i) {
      const e = j.e, l = retourne(e.g, i, r); if (!(i >= 0 && i < 64) || !l.length) return false;
      e.g[i] = r; l.forEach(k => { e.g[k] = r; }); e.pris = l; e.der = i; e.saute = null;
      if (peutR(e.g, autre(r))) suivant(j); else if (peutR(e.g, r)) { e.saute = autre(r); j.t0 = null; } else plus(j, { a: this.score(j, 'a'), b: this.score(j, 'b') });
      return true;
    },
    passer(j) { if (peutR(j.e.g, autre(j.tour))) return false; const g = j.e.g, l = g.map((_, i) => i).filter(i => retourne(g, i, j.tour).length); return this.jouer(j, j.tour, l[pif(l.length)]); }
  };

  // ——— Dames (10 × 10) : a joue vers le haut, b vers le bas ; quand on peut prendre, on prend ———
  const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], camp = p => p ? p[0] : null;
  const coupsPion = (g, i) => {
    const p = g[i], r = camp(p), x = i % 10, y = Math.floor(i / 10), v = (a, b) => a >= 0 && a < 10 && b >= 0 && b < 10 ? g[b * 10 + a] : undefined, L = { pas: [], prises: [] };
    for (const [a, b] of DIAG) {
      if (p.length > 1) { let u = x + a, w = y + b; while (v(u, w) === 0) { L.pas.push({ vers: w * 10 + u }); u += a; w += b; } if (v(u, w) && camp(v(u, w)) !== r) { const pris = w * 10 + u; u += a; w += b; while (v(u, w) === 0) { L.prises.push({ vers: w * 10 + u, pris }); u += a; w += b; } } }
      else { if (b === (r === 'a' ? -1 : 1) && v(x + a, y + b) === 0) L.pas.push({ vers: (y + b) * 10 + x + a }); if (v(x + a, y + b) && camp(v(x + a, y + b)) !== r && v(x + 2 * a, y + 2 * b) === 0) L.prises.push({ vers: (y + 2 * b) * 10 + x + 2 * a, pris: (y + b) * 10 + x + a }); }
    }
    return L;
  };
  const coupsDames = (e, r) => {
    const G = e.g.map((p, i) => camp(p) === r && (e.suite == null || e.suite === i) ? [i, coupsPion(e.g, i)] : null).filter(Boolean), o = {}, prend = G.some(x => x[1].prises.length);
    G.forEach(([i, l]) => { const c = prend || e.suite != null ? l.prises : l.pas; if (c.length) o[i] = c; }); return o;
  };
  const damer = (e, i) => { const y = Math.floor(i / 10); if (e.g[i] === 'a' && y === 0) e.g[i] = 'aD'; if (e.g[i] === 'b' && y === 9) e.g[i] = 'bD'; };
  JEUX.dames = {
    nom: 'Dames', ic: '⚫', sorte: 'réflexion', regle: 'Avance en diagonale. Si tu peux prendre un pion, tu dois le prendre.', teinte: ['#5a3018', '#fff1dc', '#74431f', '#ffcf5c'],
    coups: coupsDames, debut() { return { g: Array.from({ length: 100 }, (_, i) => { const y = Math.floor(i / 10); return (i % 10 + y) % 2 === 0 ? 0 : y < 4 ? 'b' : y > 5 ? 'a' : 0; }), suite: null, calme: 0, der: null }; },
    score: (j, r) => 20 - j.e.g.filter(p => camp(p) === autre(r)).length,
    jouer(j, r, c) {
      const e = j.e, l = coupsDames(e, r)[c && c.de], m = l && l.find(x => x.vers === c.vers); if (!m) return false;
      const dame = e.g[c.de].length > 1; e.g[c.vers] = e.g[c.de]; e.g[c.de] = 0; e.der = [c.de, c.vers]; e.calme = m.pris == null && dame ? e.calme + 1 : 0;
      if (m.pris != null) { e.g[m.pris] = 0; if (coupsPion(e.g, c.vers).prises.length) { e.suite = c.vers; j.t0 = null; return true; } }
      e.suite = null; damer(e, c.vers); return this.apresCoup(j, r);
    },
    apresCoup(j, r) { if (!Object.keys(coupsDames(j.e, autre(r))).length) fin(j, r); else if (j.e.calme >= 40) fin(j, 'nul'); else suivant(j); return true; },
    passer(j) { if (j.e.suite != null) { const i = j.e.suite; j.e.suite = null; damer(j.e, i); } return this.apresCoup(j, j.tour); }
  };

  // ——— Dominos : on ne dit pas à l'autre combien il en reste, ni s'il a pioché ———
  const bouts = c => [c[0][0], c[c.length - 1][1]];
  const pose = (c, d, b) => { const [g, f] = bouts(c); if (b !== 'g') { if (d[0] === f) return [...c, d]; if (d[1] === f) return [...c, [d[1], d[0]]]; } if (b !== 'f') { if (d[1] === g) return [d, ...c]; if (d[0] === g) return [[d[1], d[0]], ...c]; } return null; };
  JEUX.dominos = {
    nom: 'Dominos', ic: '🁢', sorte: 'chacun son tour', regle: 'Pose un domino qui a le même nombre. Le premier qui n\'en a plus gagne.', teinte: ['#1f5c4d', '#ffffff', '#17473b', '#ffd23f'],
    pose, debut() { const t = []; for (let i = 0; i < 7; i++) for (let k = i; k < 7; k++) t.push([i, k]); const l = mel(t.filter(d => d[0] !== 6 || d[1] !== 6)); return { m: { a: l.slice(0, 7), b: l.slice(7, 14) }, p: l.slice(14), c: [[6, 6]], mot: null }; },
    peut: (e, r) => e.m[r].some(d => pose(e.c, d)),
    jouer(j, r, c) {
      const e = j.e; if (!c) return false;
      if (c.d != null) { const d = e.m[r][c.d], n = d && pose(e.c, d, c.bout); if (!n) return false; e.c = n; e.m[r].splice(c.d, 1); e.mot = { r, d }; if (!e.m[r].length) fin(j, r); else this.tour(j); return true; }
      if (this.peut(e, r)) return false;
      if (c.pioche) { if (!e.p.length) return false; e.m[r].push(e.p.shift()); return true; }   // le chronomètre continue : l'autre ne voit rien
      if (c.passe) { if (e.p.length) return false; e.mot = { r, passe: 1 }; this.tour(j); return true; }
      return false;
    },
    tour(j) { const e = j.e; if (!e.p.length && !this.peut(e, 'a') && !this.peut(e, 'b')) { const n = r => e.m[r].reduce((t, d) => t + d[0] + d[1], 0); e.bloque = { a: n('a'), b: n('b') }; plus(j, { a: -e.bloque.a, b: -e.bloque.b }); } else suivant(j); }
  };

  // ——— Serpents et échelles ———
  const ECH = { 4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92 }, SER = { 27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41 };
  JEUX.serpents = {
    nom: 'Serpents et échelles', ic: '🐍', sorte: 'au dé', regle: 'Lance le dé ! Le premier à la case 100 gagne.', teinte: ['#ffd9a0', '#4a2408', '#fff6e6', '#d1431f'],
    ECH, SER, debut: () => ({ p: { a: 0, b: 0 }, d: null, mot: null }), score: (j, r) => j.e.p[r],
    jouer(j, r, c) {
      if (c !== 'de') return false; const e = j.e, d = 1 + pif(6); let n = e.p[r] + d, quoi = 'pas'; const pied = n;
      if (n > 100) { n = e.p[r]; quoi = 'trop'; } else if (ECH[n]) { n = ECH[n]; quoi = 'echelle'; } else if (SER[n]) { n = SER[n]; quoi = 'serpent'; }
      e.p[r] = n; e.d = d; e.mot = { r, d, quoi, pied, n }; if (n === 100) fin(j, r); else suivant(j); return true;
    },
    passer(j) { return this.jouer(j, j.tour, 'de'); }
  };

  // ——— Pierre feuille ciseaux ———
  JEUX.pierre = {
    nom: 'Pierre feuille ciseaux', ic: '✂️', sorte: 'au hasard', regle: 'Choisissez en secret, en même temps.', teinte: ['#b8a1ff', '#24124f', '#e4daff', '#24124f'],
    options: [{ id: 'but', titre: 'Combien de manches à gagner ?', l: [[2, '2 manches'], [3, '3 manches'], [5, '5 manches']] }],
    debut: o => ({ c: { a: null, b: null }, m: { a: 0, b: 0 }, but: o.but || 3, n: 1 }), libre: () => true, score: (j, r) => j.e.m[r] + '/' + j.e.but, pauseMs: 2600,
    jouer(j, r, c) {
      const e = j.e; if (e.pause || e.c[r] || !['p', 'f', 'c'].includes(c)) return false; e.c[r] = c; if (!les2(e.c)) return true;
      const g = e.c.a === e.c.b ? 'nul' : { p: 'c', f: 'p', c: 'f' }[e.c.a] === e.c.b ? 'a' : 'b'; if (g !== 'nul') e.m[g]++; if (g !== 'nul' && e.m[g] >= e.but) fin(j, g); else e.pause = g; j.t0 = null; return true;
    },
    apres(j) { const e = j.e; if (!e.pause) return false; e.pause = null; e.c = { a: null, b: null }; e.n++; return true; },
    passer(j) { ['a', 'b'].forEach(r => { if (j.phase === 'joue' && !j.e.c[r]) this.jouer(j, r, 'pfc'[pif(3)]); }); return true; }
  };

  // ——— Le code secret : on choisit chacun son code, puis on cherche en même temps, essai par essai ———
  const noter = (k, e) => { let b = 0, m = 0; const r = [], t = []; e.forEach((c, i) => { if (c === k[i]) b++; else { r.push(k[i]); t.push(c); } }); t.forEach(c => { const i = r.indexOf(c); if (i >= 0) { m++; r.splice(i, 1); } }); return [b, m]; };
  const code4 = c => Array.isArray(c) && c.length === 4 && c.every(x => Number.isInteger(x) && x >= 0 && x < 8);
  JEUX.code = {
    nom: 'Le code secret', ic: '🔐', sorte: 'réflexion', regle: 'Trouve les 4 couleurs de l\'autre, en 10 essais.', teinte: ['#232a5c', '#ffffff', '#323b7d', '#ffcf3f'],
    noter, debut: () => ({ k: { a: null, b: null }, l: { a: [], b: [] }, prep: true }), libre: () => true, duree: () => 60, score: (j, r) => j.e.l[r].length + '/10',
    jouer(j, r, c) {
      const e = j.e; if (!code4(c)) return false;
      if (e.prep) { if (e.k[r]) return false; e.k[r] = c; if (les2(e.k)) { e.prep = false; j.t0 = null; } return true; }
      if (e.l[r].length > e.l[autre(r)].length) return false; e.l[r].push(c); this.bilan(j); return true;
    },
    bilan(j) {
      const e = j.e; if (e.l.a.length !== e.l.b.length) return; const der = r => e.l[r][e.l[r].length - 1], ok = r => der(r) && noter(e.k[autre(r)], der(r))[0] === 4, a = ok('a'), b = ok('b');
      if (a || b) fin(j, a && b ? 'nul' : a ? 'a' : 'b'); else if (e.l.a.length >= 10) fin(j, 'nul'); else j.t0 = null;
    },
    passer(j) { const e = j.e; if (e.prep) { ['a', 'b'].forEach(r => { if (!e.k[r]) e.k[r] = [pif(8), pif(8), pif(8), pif(8)]; }); e.prep = false; j.t0 = null; return true; } const n = Math.max(e.l.a.length, e.l.b.length) + (e.l.a.length === e.l.b.length ? 1 : 0); ['a', 'b'].forEach(r => { if (e.l[r].length < n) e.l[r].push(null); }); this.bilan(j); return true; }
  };

  // ——— Mot mystère : le pendu, avec des ballons. Chacun son mot, chacun son tour ———
  const MOTS = [
    'CHAT|Il ronronne,LUNE|Elle brille la nuit,GATEAU|On le mange,CHEVAL|Un ami du cow-boy,PLAGE|Il y a du sable,FLEUR|Dans le jardin,TIGRE|Il a des rayures,BANANE|Un fruit jaune,ECOLE|On y apprend,NEIGE|Elle est froide,PIRATE|Il cherche un trésor,LAPIN|Il aime les carottes,ROBOT|Une machine,SOLEIL|Il chauffe,TRAIN|Il roule sur des rails,FUSEE|Vers les étoiles,POMME|Un fruit,OURS|Il aime le miel,VELO|Il a deux roues,CHAPEAU|Sur la tête',
    'LICORNE|Un animal magique,CACTUS|Ça pique,SALOON|Un endroit du Far West,GUITARE|Un instrument,PLANETE|Dans l\'espace,DRAGON|Il crache du feu,CHOCOLAT|Un délice,TEMPETE|Beaucoup de vent,CHATEAU|Pour un roi,MONTAGNE|C\'est haut,DAUPHIN|Il saute dans la mer,ESCARGOT|Il porte sa maison,PARAPLUIE|Quand il pleut,CITROUILLE|Pour Halloween,TROMPETTE|Un instrument,PAPILLON|Il était une chenille,FANTOME|Il fait peur,VOLCAN|Il se réveille parfois,BISCUIT|Au goûter,SHERIF|Il a une étoile',
    'RYTHME|En musique,JONGLEUR|Au cirque,KAYAK|Sur l\'eau,OXYGENE|Dans l\'air,WAGON|Sur des rails,LABYRINTHE|On s\'y perd,HIEROGLYPHE|En Égypte,XYLOPHONE|Un instrument,ZEPPELIN|Dans le ciel,MYSTERE|On ne sait pas,CREPUSCULE|Le soir,KIOSQUE|Dans un parc,PYJAMA|La nuit,ABYSSE|Au fond de la mer,HAMAC|Pour la sieste,YOURTE|Une maison ronde,BOUSSOLE|Elle montre le nord,ACROBATE|Au cirque,SPHINX|En Égypte,HIPPOCAMPE|Dans la mer'
  ].map(t => t.split(',').map(x => x.split('|')));
  JEUX.mot = {
    nom: 'Mot mystère', ic: '🎈', sorte: 'le jeu du pendu', regle: 'C\'est le pendu, avec des ballons : une mauvaise lettre, et un ballon s\'envole. Une bonne lettre, et tu rejoues.', teinte: ['#ffe8f3', '#4a1a3a', '#ffffff', '#c2347f'],
    options: [NIVEAU], debut(o) { const n = o.niv || 0, l = mel(MOTS[n]); return { w: { a: l[0], b: l[1] }, l: { a: [], b: [] }, max: [10, 8, 6][n] }; },
    reste: (e, r) => e.max - e.l[r].filter(x => !e.w[r][0].includes(x)).length, score(j, r) { return '🎈' + this.reste(j.e, r); },
    jouer(j, r, c) {
      const e = j.e; if (!/^[A-Z]$/.test(c) || e.l[r].includes(c)) return false; e.l[r].push(c); const w = e.w[r][0];
      if ([...w].every(x => e.l[r].includes(x))) fin(j, r); else if (this.reste(e, r) <= 0) fin(j, autre(r)); else if (w.includes(c)) j.t0 = null; else suivant(j); return true;
    }
  };

  // ——— Mots mêlés ———
  const CACHES = 'LICORNE CACTUS ETOILE CHEVAL GATEAU SHERIF LUNE CHAT FUSEE PIRATE DRAGON TRESOR SOLEIL MANCHOT LASSO SALOON BOTTE CARTE FEUILLE VIOLON CREPE HIBOU RENARD LOUTRE TIGRE BALLON JARDIN NUAGE PLAGE FLEUR'.split(' '), GRI = {};
  const grilleMots = s => {
    if (GRI[s]) return GRI[s]; const h = hasard(s), g = Array(100).fill(''), o = {}, dir = [[1, 0], [0, 1], [1, 1], [-1, 1]];
    for (const m of h.mel(CACHES)) {
      if (Object.keys(o).length === 8) break;
      for (let t = 0; t < 60; t++) { const [a, b] = dir[Math.floor(h.h() * 4)], x = Math.floor(h.h() * 10), y = Math.floor(h.h() * 10), n = m.length - 1; if (x + a * n < 0 || x + a * n > 9 || y + b * n > 9) continue; const c = [...m].map((_, i) => (y + b * i) * 10 + x + a * i); if (c.every((k, i) => !g[k] || g[k] === m[i])) { c.forEach((k, i) => { g[k] = m[i]; }); o[m] = c; break; } }
    }
    return GRI[s] = { g: g.map(l => l || 'ABCDEFGHIJLMNOPRSTUV'[Math.floor(h.h() * 20)]), o };
  };
  JEUX.meles = {
    nom: 'Mots mêlés', ic: '🔍', sorte: 'en même temps', regle: 'Touche une par une toutes les lettres d\'un mot. Vous cherchez en même temps !', teinte: ['#fff4b8', '#33310a', '#ffffff', '#33310a'],
    grille: grilleMots, debut: () => ({ s: graine(), q: {} }), libre: () => true, duree: () => 240, score: (j, r) => Object.values(j.e.q).filter(x => x === r).length,
    jouer(j, r, c) {
      const e = j.e, { o } = grilleMots(e.s); if (!Array.isArray(c)) return false; const m = Object.keys(o).find(w => !e.q[w] && o[w].length === c.length && o[w].every(k => c.includes(k))); if (!m) return false;
      e.q[m] = r; if (Object.keys(e.q).length === Object.keys(o).length) this.passer(j); return true;
    },
    passer(j) { plus(j, { a: this.score(j, 'a'), b: this.score(j, 'b') }); return true; }
  };

  // ——— Tu préfères ? ———
  JEUX.preferes = {
    nom: 'Tu préfères ?', ic: '🤷', sorte: 'pour rire', regle: 'Choisissez en secret : avez-vous les mêmes goûts ?', teinte: ['#ff9f8a', '#4a1420', '#ffd9cf', '#4a1420'],
    debut: () => ({ prep: true, w: { a: null, b: null }, l: [], i: 0, r: { a: null, b: null }, n: 0 }), libre: () => true, duree: j => j.e.prep ? 120 : 30, pauseMs: 2600,
    jouer(j, r, c) {
      const e = j.e;
      if (e.prep) { if (e.w[r] || !Array.isArray(c)) return false; e.w[r] = c.slice(0, 2).map(q => [texte(q[0], 60), texte(q[1], 60)]).filter(q => q[0] && q[1]); if (les2(e.w)) this.lancer(j); return true; }
      if (e.pause || e.r[r] != null || (c !== 0 && c !== 1)) return false; e.r[r] = c; if (les2(e.r)) this.bilan(j); return true;
    },
    /* les 13 questions du jeu, plus celles des joueurs (de 0 à 2 chacun), mélangées */
    lancer(j) { const e = j.e; e.prep = false; e.l = mel(mel(D.CENT.map((_, i) => i)).slice(0, 13).concat(['a', 'b'].flatMap(r => (e.w[r] || []).map(q => ({ q, r }))))); j.t0 = null; },
    bilan(j) { const e = j.e; if (e.r.a === e.r.b && e.r.a >= 0) e.n++; e.pause = 1; j.t0 = null; },
    apres(j) { const e = j.e; if (!e.pause) return false; e.pause = null; if (e.i + 1 >= e.l.length) fin(j, 'nul'); else { e.i++; e.r = { a: null, b: null }; } return true; },
    passer(j) { const e = j.e; if (e.prep) { this.lancer(j); return true; } ['a', 'b'].forEach((r, i) => { if (e.r[r] == null) e.r[r] = -1 - i; }); this.bilan(j); return true; },
    finDit: e => ['💞 ' + e.n + ' fois pareil !', 'Sur ' + e.l.length + ' questions.']
  };

  // ——— Quiz à deux ———
  JEUX.quiz = {
    nom: 'Quiz à deux', ic: '🧠', sorte: '4 thèmes', regle: 'Répondez tous les deux, en secret.', teinte: ['#ffc93c', '#3a2300', '#fff2cc', '#3a2300'],
    options: [{ id: 'th', titre: 'Quel thème ?', l: [[4, '🎲 Un peu de tout'], [0, '🐾 Animaux'], [1, '🎬 Films'], [2, '🎵 Musique'], [3, '📚 École']] }, NIVEAU],
    debut(o) { const n = o.niv || 0, th = o.th == null ? 4 : o.th, L = D.QUIZ, dans = t => mel(L[t][n].map((_, i) => [t, n, i])); const l = th < 4 ? dans(th) : mel([0, 1, 2, 3].flatMap(t => dans(t).slice(0, 2))); return { l: l.slice(0, 8).map(q => [...q, mel([0, 1, 2, 3])]), i: 0, r: { a: null, b: null }, p: { a: 0, b: 0 } }; },
    libre: () => true, pauseMs: 3500, score: (j, r) => j.e.p[r],
    /* la bonne réponse est toujours écrite en premier dans la liste ; l'ordre affiché est mélangé */
    jouer(j, r, c) { const e = j.e; if (e.pause || e.r[r] != null || !(c >= 0 && c < 4)) return false; e.r[r] = c; if (les2(e.r)) this.bilan(j); return true; },
    bilan(j) { const e = j.e; ['a', 'b'].forEach(r => { if (e.r[r] === 0) e.p[r]++; }); e.pause = 1; j.t0 = null; },
    apres(j) { const e = j.e; if (!e.pause) return false; e.pause = null; if (e.i + 1 >= e.l.length) plus(j, e.p); else { e.i++; e.r = { a: null, b: null }; } return true; },
    passer(j) { ['a', 'b'].forEach(r => { if (j.e.r[r] == null) j.e.r[r] = -1; }); this.bilan(j); return true; }
  };

  // ——— Devine l'emoji : chacun son tour, 3 mots chacun ———
  const EMOTS = 'Un métier|Pirate,Une fête|Anniversaire,Un animal|Manchot,Un lieu|Château,Un métier|Astronaute,Un lieu|Plage,Un animal|Dragon,Un métier|Pompier,Un objet|Trésor,Une fête|Noël,Un métier|Magicien,Un personnage|Princesse,Un métier|Pêcheur,Un personnage|Fantôme,Un sport|Course,Un lieu|Île,Un métier|Chevalier,Un personnage|Roi,Un temps|Neige,Un animal|Perroquet,Un moment|Nuit,Un lieu|Maison hantée,Une chose|Musique,Une fête|Halloween,Un lieu|Espace,Un moment|Vacances,Un sentiment|Amour,Un sentiment|Peur,Un objet|Bougie,Une chose|Voyage,Un métier|Chanteur,Un lieu|Pôle Nord,Un objet|Glaçon,Un objet|Bateau,Un lieu|Banque,Un personnage|Reine'.split(',').map(x => x.split('|'));
  const PALETTE = ['🏴‍☠️', '⛵', '💰', '🦜', '🗺️', '🎂', '🎁', '🎈', '🎉', '🕯️', '🐧', '❄️', '🧊', '🖤', '🤍', '🏰', '👑', '🐉', '⚔️', '👸', '🚀', '🌙', '👩‍🚀', '⭐', '🌍', '🔥', '🏃', '😀', '😱', '❤️', '🎩', '🗡️', '🏝️', '🐟', '🌊', '🍬', '🎵', '👻', '🏠', '👀', '👨', '👩'];
  JEUX.emoji = {
    nom: 'Devine l\'emoji', ic: '😂', sorte: 'à deviner', regle: 'Fais deviner un mot avec des emojis, chacun son tour.', teinte: ['#7be0c3', '#0f3b32', '#d8fff3', '#0f3b32'],
    PALETTE, EMOTS, debut(o, j) { return { i: 0, n: 0, etape: 'mot', props: mel(EMOTS.map((_, i) => i)).slice(0, 18), w: null, l: [], ind: 0, faux: 0, mot: null }; }, duree: j => j.e.etape === 'mot' ? 45 : 75, pauseMs: 3500,
    choix: e => e.props.slice(e.i * 3, e.i * 3 + 3).map(i => EMOTS[i]),
    jouer(j, r, c) {
      const e = j.e; if (e.pause || !c) return false;
      if (e.etape === 'mot') { if (c.mot != null) { e.w = this.choix(e)[c.mot]; if (!e.w) return false; } else { const t = texte(c.sien, 24); if (net(t).length < 2) return false; e.w = ['Un mot', t]; } e.etape = 'compose'; j.t0 = null; return true; }
      if (e.etape === 'compose') { const l = Array.isArray(c.envoi) ? c.envoi.filter(x => PALETTE.includes(x)).slice(0, 5) : []; if (!l.length) return false; e.l = l; e.etape = 'devine'; suivant(j); return true; }
      if (c.rep != null) { if (!net(c.rep)) return false; if (net(c.rep) === net(e.w[1])) { e.n++; e.pause = 1; e.mot = { ok: 1 }; j.t0 = null; } else { e.faux++; e.mot = { faux: texte(c.rep, 24) }; } return true; }
      if (c.ind) { if (e.ind >= 3) return false; e.ind++; return true; }
      if (c.chat) { if (e.ind < 3) return false; e.pause = 1; e.mot = { chat: 1 }; j.t0 = null; return true; }
      return false;
    },
    /* le tour d'après commence par celui qui vient de deviner */
    apres(j) { const e = j.e; if (!e.pause) return false; e.pause = null; if (++e.i >= 6) { fin(j, 'nul'); return true; } j.tour = e.i % 2 ? autre(j.premier) : j.premier; Object.assign(e, { etape: 'mot', w: null, l: [], ind: 0, faux: 0, mot: null }); return true; },
    passer(j) { const e = j.e; e.pause = 1; e.mot = { temps: 1 }; j.t0 = null; return true; },
    finDit: e => [(e.n >= 4 ? '🎉 ' : '') + e.n + (e.n > 1 ? ' mots trouvés' : ' mot trouvé') + ' sur 6 !', 'Vous jouez ensemble.']
  };

  // ——— Vrai ou mensonge : 2 manches ———
  JEUX.mensonge = {
    nom: 'Vrai ou mensonge', ic: '🤥', sorte: 'à deviner', regle: 'Écris deux vérités et un mensonge sur toi.', teinte: ['#ffb84d', '#3d1c00', '#ffe3b0', '#5b2a00'],
    debut: () => ({ n: 1, p: { a: null, b: null }, d: { a: null, b: null }, s: { a: 0, b: 0 } }), libre: () => true, duree: j => les2(j.e.p) ? 45 : 150, pauseMs: 7000, score: (j, r) => j.e.s[r],
    jouer(j, r, c) {
      const e = j.e; if (e.pause) return false;
      if (!les2(e.p)) { if (e.p[r] || !c || !Array.isArray(c.p)) return false; const t = c.p.slice(0, 3).map(x => texte(x, 90)); if (t.length !== 3 || t.some(x => !x) || ![0, 1, 2].includes(c.f)) return false; e.p[r] = { t, f: c.f }; if (les2(e.p)) j.t0 = null; return true; }
      if (e.d[r] != null || ![0, 1, 2].includes(c)) return false; e.d[r] = c; if (les2(e.d)) this.bilan(j); return true;
    },
    bilan(j) { const e = j.e; ['a', 'b'].forEach(r => { const o = e.p[autre(r)]; if (o.f == null || e.d[r] === o.f) e.s[r]++; else e.s[autre(r)]++; }); e.pause = 1; j.t0 = null; },
    apres(j) { const e = j.e; if (!e.pause) return false; e.pause = null; if (e.n >= 2) plus(j, e.s); else { e.n++; e.p = { a: null, b: null }; e.d = { a: null, b: null }; } return true; },
    passer(j) {
      const e = j.e;
      if (!les2(e.p)) { const manque = ['a', 'b'].filter(r => !e.p[r]); if (manque.length === 2) { fin(j, 'nul'); return true; } e.p[manque[0]] = { t: ['…', '…', '…'], f: null }; e.d[autre(manque[0])] = 0; j.t0 = null; return true; }   // rien écrit : l'autre a le point
      ['a', 'b'].forEach(r => { if (e.d[r] == null) e.d[r] = -1; }); this.bilan(j); return true;
    }
  };

  // ——— Tu me connais ? ———
  JEUX.connais = {
    nom: 'Tu me connais ?', ic: '💞', sorte: 'à deviner', regle: 'Réponds pour toi, puis devine ce que l\'autre a répondu.', teinte: ['#ff8fb3', '#4a0f2a', '#ffd6e3', '#4a0f2a'],
    debut: () => ({ l: mel(D.CONNAIS.map((_, i) => i)).slice(0, 6), i: 0, r: { a: null, b: null }, p: { a: 0, b: 0 } }), libre: () => true, duree: () => 45, pauseMs: 4500, score: (j, r) => j.e.p[r],
    jouer(j, r, c) { const e = j.e; if (e.pause || e.r[r] || !c || ![0, 1, 2, 3].includes(c.moi) || ![0, 1, 2, 3].includes(c.lui)) return false; e.r[r] = { moi: c.moi, lui: c.lui }; if (les2(e.r)) this.bilan(j); return true; },
    bilan(j) { const e = j.e; ['a', 'b'].forEach(r => { if (e.r[r].lui >= 0 && e.r[r].lui === e.r[autre(r)].moi) e.p[r]++; }); e.pause = 1; j.t0 = null; },
    apres: JEUX.quiz.apres, passer(j) { ['a', 'b'].forEach(r => { if (!j.e.r[r]) j.e.r[r] = { moi: -1, lui: -2 }; }); this.bilan(j); return true; }
  };

  // ——— La chasse au trésor ———
  const loin = (i, k) => Math.max(Math.abs(i % 7 - k % 7), Math.abs(Math.floor(i / 7) - Math.floor(k / 7)));
  JEUX.tresor = {
    nom: 'La chasse au trésor', ic: '💎', sorte: 'tu chauffes !', regle: 'Creuse : 🔥 tout près, ☀️ pas loin, ❄️ loin.', teinte: ['#17697a', '#ffffff', '#1f8196', '#ffd23f'],
    signe: d => d === 0 ? '💎' : d === 1 ? '🔥' : d <= 3 ? '☀️' : '❄️', debut: () => ({ t: { a: null, b: null }, m: { a: {}, b: {} }, prep: true }), libre: j => j.e.prep, score: (j, r) => '⛏️' + Object.keys(j.e.m[r]).length,
    jouer(j, r, c) {
      const e = j.e; if (!Number.isInteger(c) || c < 0 || c > 48) return false;
      if (e.prep) { if (e.t[r] != null) return false; e.t[r] = c; if (les2(e.t)) { e.prep = false; j.t0 = null; } return true; }
      if (e.m[r][c] != null) return false; const d = loin(c, e.t[autre(r)]); e.m[r][c] = d; if (d) suivant(j); else fin(j, r); return true;
    },
    passer(j) { const e = j.e; if (!e.prep) return false; ['a', 'b'].forEach(r => { if (e.t[r] == null) e.t[r] = pif(49); }); e.prep = false; j.t0 = null; return true; }
  };

  // ——— Le labyrinthe : a part d'en bas, b part d'en haut ———
  const bloque = (w, i, k) => { const x = i % 7, y = Math.floor(i / 7), u = k % 7, v = Math.floor(k / 7); return w.some(m => x === u ? m.s === 'h' && m.y === Math.min(y, v) && (m.x === x || m.x === x - 1) : m.s === 'v' && m.x === Math.min(x, u) && (m.y === y || m.y === y - 1)); };
  const voisins = (w, i) => { const x = i % 7, y = Math.floor(i / 7); return [[0, -1], [1, 0], [-1, 0], [0, 1]].filter(([a, b]) => x + a >= 0 && x + a < 7 && y + b >= 0 && y + b < 7).map(([a, b]) => i + a + 7 * b).filter(k => !bloque(w, i, k)); };
  const sort = (w, d, ligne) => { const vu = { [d]: 1 }, f = [d]; while (f.length) { const i = f.shift(); if (Math.floor(i / 7) === ligne) return true; voisins(w, i).forEach(k => { if (!vu[k]) { vu[k] = 1; f.push(k); } }); } return false; };
  const murOk = (e, m) => m && ['h', 'v'].includes(m.s) && m.x >= 0 && m.x < 6 && m.y >= 0 && m.y < 6 && !e.w.some(o => (o.x === m.x && o.y === m.y) || (o.s === m.s && (m.s === 'h' ? o.y === m.y && Math.abs(o.x - m.x) === 1 : o.x === m.x && Math.abs(o.y - m.y) === 1))) && sort([...e.w, m], e.p.a, 0) && sort([...e.w, m], e.p.b, 6);
  const pasLab = (e, r) => { const o = e.p[autre(r)]; return voisins(e.w, e.p[r]).flatMap(k => k === o ? voisins(e.w, o).filter(z => z !== e.p[r]) : [k]); };
  JEUX.labyrinthe = {
    nom: 'Le labyrinthe', ic: '🌀', sorte: 'réflexion', regle: 'Avance d\'une case, ou pose un mur. Traverse avant l\'autre !', teinte: ['#2f2350', '#ffffff', '#46367a', '#ffd23f'],
    pas: pasLab, murOk, debut: () => ({ p: { a: 45, b: 3 }, w: [], r: { a: 6, b: 6 }, mot: null }), score: (j, r) => '🧱' + j.e.r[r],
    jouer(j, r, c) {
      const e = j.e; if (!c) return false;
      if (c.mur) { const m = { x: c.mur.x, y: c.mur.y, s: c.mur.s, j: r }; if (!e.r[r] || !murOk(e, m)) return false; e.w.push(m); e.r[r]--; e.mot = { r, mur: 1 }; suivant(j); return true; }
      if (!pasLab(e, r).includes(c.va)) return false; e.p[r] = c.va; e.mot = { r }; if (Math.floor(c.va / 7) === (r === 'a' ? 0 : 6)) fin(j, r); else suivant(j); return true;
    }
  };

  // ——— Les différences ———
  JEUX.differences = {
    nom: 'Les différences', ic: '🔎', sorte: 'en même temps', regle: 'Trouve les 7 différences avant l\'autre. Touche une des deux images.', teinte: ['#0e7c66', '#ffffff', '#14967c', '#ffd23f'],
    NB: [12, 12, 12], debut() { const n = pif(3); return { n, l: mel(Array.from({ length: this.NB[n] }, (_, i) => i)).slice(0, 7), sens: pif(2), d: {} }; }, libre: () => true, duree: () => 180, score: (j, r) => Object.values(j.e.d).filter(x => x === r).length,
    jouer(j, r, k) { const e = j.e; if (!e.l.includes(k) || e.d[k]) return false; e.d[k] = r; if (Object.keys(e.d).length === 7) this.passer(j); return true; },
    passer: JEUX.meles.passer
  };

  // ——— Cache-chats : 4 chats de 4, 3, 3 et 2 cases sur une grille de 8 × 8 ———
  const TAILLES = [4, 3, 3, 2];
  const cacher = () => { for (;;) { const pris = {}, l = []; for (const n of TAILLES) { for (let t = 0; t < 80; t++) { const h = pif(2), x = pif(h ? 9 - n : 8), y = pif(h ? 8 : 9 - n), c = Array.from({ length: n }, (_, i) => h ? y * 8 + x + i : (y + i) * 8 + x); if (c.every(k => !pris[k])) { c.forEach(k => { pris[k] = 1; }); l.push(c); break; } } } if (l.length === 4) return l; } };
  const bienCaches = l => Array.isArray(l) && l.length === 4 && l.every((c, i) => Array.isArray(c) && c.length === TAILLES[i] && c.every(k => Number.isInteger(k) && k >= 0 && k < 64) && (c.every((k, n) => k === c[0] + n && Math.floor(k / 8) === Math.floor(c[0] / 8)) || c.every((k, n) => k === c[0] + 8 * n))) && new Set(l.flat()).size === 12;
  JEUX.cache = {
    nom: 'Cache-chats', ic: '🐱', sorte: 'à chercher', regle: 'Trouve les 4 chats cachés de l\'autre. Un chat trouvé, et tu rejoues.', teinte: ['#f7d9dc', '#43202f', '#ffffff', '#a8324a'],
    cacher, TAILLES, debut: () => ({ c: { a: null, b: null }, t: { a: {}, b: {} }, prep: true }), libre: j => j.e.prep, duree: j => j.e.prep ? 60 : 30,
    trouves: (e, r) => e.c[autre(r)] ? e.c[autre(r)].filter(c => c.every(k => e.t[r][k])).length : 0, score(j, r) { return this.trouves(j.e, r) + '/4'; },
    jouer(j, r, c) {
      const e = j.e; if (e.prep) { if (e.c[r] || !bienCaches(c)) return false; e.c[r] = c; if (les2(e.c)) { e.prep = false; j.t0 = null; } return true; }
      if (!Number.isInteger(c) || c < 0 || c > 63 || e.t[r][c]) return false; const oui = e.c[autre(r)].some(x => x.includes(c)); e.t[r][c] = oui ? 2 : 1; e.der = [r, c];
      if (this.trouves(e, r) === 4) fin(j, r); else if (oui) j.t0 = null; else suivant(j); return true;
    },
    passer(j) { const e = j.e; if (!e.prep) return false; ['a', 'b'].forEach(r => { if (!e.c[r]) e.c[r] = cacher(); }); e.prep = false; j.t0 = null; return true; }
  };
  if (typeof module !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
