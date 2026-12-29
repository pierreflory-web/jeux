/* Jouer à deux — les aides du Pack Équipe (sans affichage). À charger après jeux3.js, avant les vues.
   💡 indice : dans les jeux où quelque chose est caché. Il montre un petit morceau et ne fait jamais gagner.
   🃏 joker  : dans les jeux au tour par tour, annule son dernier coup (tant que l'autre n'a pas joué).
   Les objets viennent du lanceur (MesJeux.bonus('deux') : { indice, joker }). L'état de la partie garde :
     j.aides = { a: { indice: n, joker: n }, b: {…} }   ce que chacun a déjà utilisé dans cette partie
     j.nc    = numéro du dernier changement de la partie
     j.prec  = { r, nc, snap }   l'état juste avant le dernier coup (pour le joker) */
(function (racine) {
  'use strict';
  var D = racine.Deux || require('./regles.js'), JEUX = D.JEUX, autre = D.autre, copie = D.outils.copie;
  var INDICE_JEUX = ['tresor', 'code', 'mot', 'differences', 'cache'], JOKER_JEUX = ['p4', 'morpion', 'dames', 'reversi', 'dominos'];
  var MAX = { indice: 2, joker: 1 };
  var pif = function (l) { return l[Math.floor(Math.random() * l.length)]; };

  /* chaque changement de la partie compte : le joker ne marche que si personne n'a rien changé depuis le coup */
  ['jouer', 'passer', 'apres', 'secret', 'lancer', 'abandon'].forEach(function (nom) {
    var f = D[nom];
    D[nom] = function (j) {
      var n = f.apply(D, arguments); if (!n) return n;
      n.nc = (j.nc || 0) + 1;
      if (nom === 'jouer' && JOKER_JEUX.indexOf(j.k) >= 0) { var s = copie(j); delete s.prec; n.prec = { r: arguments[1], nc: n.nc, snap: s }; } else delete n.prec;
      return n;
    };
  });

  var utilise = function (j, r, k) { return ((j.aides || {})[r] || {})[k] || 0; };
  function peutAide(j, r, kind) {
    if (!j || j.phase !== 'joue' || !j.e || !MAX[kind] || j.e.prep || j.e.pause || j.e.choix) return false;
    if (utilise(j, r, kind) >= MAX[kind]) return false;
    if (kind === 'joker') return JOKER_JEUX.indexOf(j.k) >= 0 && !!j.prec && j.prec.r === r && j.prec.nc === (j.nc || 0);
    return INDICE_JEUX.indexOf(j.k) >= 0 && !!INDICE[j.k] && INDICE[j.k](copie(j), r) !== null;
  }
  var loin = function (i, k) { return Math.max(Math.abs(i % 7 - k % 7), Math.abs(Math.floor(i / 7) - Math.floor(k / 7))); };
  /* chaque indice change j.e et renvoie vrai, ou renvoie null s'il n'y a rien à montrer */
  var INDICE = {
    tresor: function (j, r) {                       // une case « tout près » du trésor, sans creuser
      var e = j.e, t = e.t[autre(r)], l = []; if (t == null) return null;
      for (var c = 0; c < 49; c++) if (e.m[r][c] == null && loin(c, t) === 1) l.push(c);
      if (!l.length) return null; e.m[r][pif(l)] = 1; return true;
    },
    cache: function (j, r) {                        // une case sans chat, montrée comme « raté »
      var e = j.e, chats = e.c[autre(r)], l = []; if (!chats) return null;
      for (var c = 0; c < 64; c++) if (!e.t[r][c] && !chats.some(function (x) { return x.indexOf(c) >= 0; })) l.push(c);
      if (l.length < 2) return null; e.t[r][pif(l)] = 1; return true;
    },
    mot: function (j, r) {                          // une lettre du mot, jamais la dernière
      var e = j.e, w = e.w[r][0], m = []; for (var i = 0; i < w.length; i++) if (e.l[r].indexOf(w[i]) < 0 && m.indexOf(w[i]) < 0) m.push(w[i]);
      if (m.length < 2) return null; e.l[r].push(pif(m)); return true;
    },
    differences: function (j, r) {                  // une différence entourée en pointillés (elle reste à trouver)
      var e = j.e, vus = (e.ind || {})[r] || [], l = e.l.filter(function (k) { return !e.d[k] && vus.indexOf(k) < 0; });
      if (l.length < 2) return null; var e2 = Object.assign({}, e.ind); e2[r] = vus.concat(pif(l)); e.ind = e2; return true;
    },
    code: function (j, r) {                         // une couleur du code de l'autre, avec sa place
      var e = j.e, k = e.k[autre(r)], vus = (e.ind || {})[r] || [], l = []; if (!k) return null;
      for (var p = 0; p < 4; p++) if (!vus.some(function (x) { return x[0] === p; })) l.push(p);
      if (l.length < 2) return null; var p = pif(l), e2 = Object.assign({}, e.ind); e2[r] = vus.concat([[p, k[p]]]); e.ind = e2; return true;
    }
  };
  /* renvoie le nouvel état, ou null si ce n'est pas permis */
  function aider(j, r, kind) {
    if (!peutAide(j, r, kind)) return null;
    var n;
    if (kind === 'joker') { n = copie(j.prec.snap); n.prec = null; } else { n = copie(j); if (!INDICE[j.k](n, r)) return null; }
    n.aides = copie(j.aides || { a: {}, b: {} }); n.aides[r] = n.aides[r] || {}; n.aides[r][kind] = (n.aides[r][kind] || 0) + 1;
    n.nc = (j.nc || 0) + 1; if (kind === 'joker') delete n.prec; else if (j.prec) n.prec = j.prec;
    n.t0 = kind === 'joker' ? null : j.t0;
    return n;
  }
  D.aides = { INDICE_JEUX: INDICE_JEUX, JOKER_JEUX: JOKER_JEUX, MAX: MAX, peut: peutAide, aider: aider, utilise: utilise };
  if (typeof module !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
