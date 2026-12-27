/* Painting Further Away à deux : les mêmes avatars et les mêmes missions que le jeu tout seul (copiés de painting/index.html) */
(function () {
  'use strict';
  var DPR = Math.min(2, window.devicePixelRatio || 1);
  // ——— Motifs de peinture (tuiles dessinées pixel par pixel, répétées sans couture) ———
  var rgbCache = {};
  function rgb(h) {
    if (rgbCache[h]) return rgbCache[h];
    var n = parseInt(h.slice(1), 16);
    return (rgbCache[h] = [n >> 16 & 255, n >> 8 & 255, n & 255]);
  }
  // les tuiles sont calculées en haute définition (×4) avec un léger lissage, puis réduites à l'affichage
  var HD = 4;
  function tuile(w, h, fn) {
    var c = document.createElement('canvas'); c.width = w * HD; c.height = h * HD;
    var x = c.getContext('2d'), img = x.createImageData(w * HD, h * HD), d = img.data;
    var off = [[.25, .25], [.75, .25], [.25, .75], [.75, .75]];
    for (var j = 0; j < h * HD; j++) for (var i = 0; i < w * HD; i++) {
      var r = 0, g = 0, b = 0;
      for (var s = 0; s < 4; s++) { var col = rgb(fn((i + off[s][0]) / HD, (j + off[s][1]) / HD)); r += col[0]; g += col[1]; b += col[2]; }
      var k = (j * w * HD + i) * 4;
      d[k] = r / 4; d[k + 1] = g / 4; d[k + 2] = b / 4; d[k + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    return c;
  }
  function uni(c) { return function () { return tuile(4, 4, function () { return c; }); }; }
  function taches(bg, c, p, liste) {
    return function () {
      return tuile(p, p, function (x, y) {
        for (var n = 0; n < liste.length; n++) {
          var t = liste[n];
          for (var ox = -p; ox <= p; ox += p) for (var oy = -p; oy <= p; oy += p)
            if (Math.hypot(x - t[0] - ox, y - t[1] - oy) < t[2]) return t[3] || c;
        }
        return bg;
      });
    };
  }
  function pois(bg, c, p, r) { return taches(bg, c, p, [[p / 2, p / 2, r]]); }
  function bandesH(liste) {
    return function () {
      var h = liste.reduce(function (a, b) { return a + b[1]; }, 0);
      return tuile(4, h, function (x, y) { var s = 0; for (var i = 0; i < liste.length; i++) { s += liste[i][1]; if (y < s) return liste[i][0]; } return liste[0][0]; });
    };
  }
  function bandesV(liste) {
    return function () {
      var w = liste.reduce(function (a, b) { return a + b[1]; }, 0);
      return tuile(w, 4, function (x) { var s = 0; for (var i = 0; i < liste.length; i++) { s += liste[i][1]; if (x < s) return liste[i][0]; } return liste[0][0]; });
    };
  }
  function diag(p, l, bg, c, anti) {
    return function () {
      return tuile(p, p, function (x, y) { var v = anti ? (((Math.floor(x) - Math.floor(y)) % p) + p) % p : (Math.floor(x) + Math.floor(y)) % p; return v < l ? c : bg; });
    };
  }
  function damier(s, a, b) {
    return function () { return tuile(2 * s, 2 * s, function (x, y) { return ((Math.floor(x / s) + Math.floor(y / s)) % 2) ? b : a; }); };
  }
  function croix(fond, ruban, p, l) {
    return function () { return tuile(p, p, function (x, y) { var a = Math.abs(x - p / 2) < l / 2, b = Math.abs(y - p / 2) < l / 2; return a || b ? ruban : fond; }); };
  }
  var fromage = taches('#FFD23F', '#E3A400', 36, [[8, 9, 5], [25, 21, 7], [12, 28, 3.5], [30, 5, 3]]);
  function feuilles() {
    return tuile(24, 24, function (x, y) {
      var centres = [[6, 6, 1], [18, 18, -1]];
      for (var n = 0; n < centres.length; n++) {
        var dx = x - centres[n][0], dy = y - centres[n][1], sg = centres[n][2];
        var u = (dx + sg * dy) / Math.SQRT2, v = (dx - sg * dy) / Math.SQRT2;
        if ((u / 5.2) * (u / 5.2) + (v / 2.4) * (v / 2.4) < 1) return Math.abs(v) < .6 ? '#2E8B3A' : '#8EE07A';
      }
      return '#3BAA4A';
    });
  }

  // ——— Les avatars ———
  // ear : couleur des oreilles · extra : détail dessiné · motif : peinture de la zone · trace : peinture de la trace (sinon le motif)
  // mission : [texte, statistique, objectif, unité]
  var AV = [
    { id: 'tomate', cat: 'couleurs', nom: 'Tomate', c: '#FF5A4E', motif: uni('#FF5A4E') },
    { id: 'lagon', cat: 'couleurs', nom: 'Lagon', c: '#2EC4F1', motif: uni('#2EC4F1') },
    { id: 'menthe', cat: 'couleurs', nom: 'Menthe', c: '#3DDC97', motif: uni('#3DDC97') },
    { id: 'citron', cat: 'couleurs', nom: 'Citron à pois', c: '#FFD23F', motif: pois('#FFD23F', '#E8B400', 24, 5.5) },
    { id: 'damier', cat: 'couleurs', nom: 'Damier', c: '#8E5CF7', motif: damier(13, '#8E5CF7', '#6A3BD6') },
    { id: 'arcenciel', cat: 'couleurs', nom: 'Arc-en-ciel', c: '#FF8A1F', motif: bandesH([['#FF5A4E', 8], ['#FF8A1F', 8], ['#FFD23F', 8], ['#3DDC97', 8], ['#2EC4F1', 8], ['#8E5CF7', 8]]), mission: ['Gagne 10 parties', 'wins', 10] },

    { id: 'tigre', cat: 'animaux', nom: 'Tigre', c: '#FF8A1F', ear: '#FF8A1F', motif: diag(16, 4, '#FF8A1F', '#0E1128'), mission: ['Gagne ta première partie', 'wins', 1] },
    { id: 'zebre', cat: 'animaux', nom: 'Zèbre', c: '#F4F1FF', ear: '#F4F1FF', motif: diag(22, 11, '#F4F1FF', '#0E1128', true), mission: ['Prends 20 % du terrain en une seule boucle', 'maxLoop', 20, ' %'] },
    { id: 'coccinelle', cat: 'animaux', nom: 'Coccinelle', c: '#E63B2E', ear: '#0E1128', motif: pois('#E63B2E', '#0E1128', 30, 6), mission: ['Efface 5 adversaires', 'kills', 5] },
    { id: 'girafe', cat: 'animaux', nom: 'Girafe', c: '#F2C14E', ear: '#F2C14E', motif: pois('#F2C14E', '#A0622D', 26, 8.5), mission: ['Joue 15 parties', 'games', 15] },
    { id: 'panda', cat: 'animaux', nom: 'Panda', c: '#FFFFFF', ear: '#0E1128', extra: 'panda', motif: taches('#FFFFFF', '#0E1128', 30, [[15, 15, 6.5]]), corps: uni('#FFFFFF'), mission: ['Gagne une partie en moins de 3 minutes', 'fast180', 1] },
    { id: 'grenouille', cat: 'animaux', nom: 'Grenouille', c: '#5BCB4A', ear: '#5BCB4A', motif: pois('#5BCB4A', '#3E9A30', 22, 4), mission: ['Atteins 50 % du terrain', 'maxPct', 50, ' %'] },
    { id: 'vache', cat: 'animaux', nom: 'Vache', c: '#FFFFFF', ear: '#0E1128', extra: 'cow', motif: taches('#FFFFFF', '#0E1128', 40, [[10, 11, 7], [29, 27, 9], [33, 6, 3.5]]), mission: ['Joue 5 parties avec un animal', 'animalGames', 5] },
    { id: 'licorne', cat: 'animaux', nom: 'Licorne', c: '#FFB3D9', ear: '#FFFFFF', extra: 'horn', motif: taches('#FFFFFF', '#FFB3D9', 24, [[6, 6, 3.2], [18, 18, 3.2, '#B3E5FF']]), trace: bandesV([['#FFB3D9', 14], ['#B3E5FF', 14], ['#D9C2FF', 14], ['#FFF3B3', 14]]), mission: ['Gagne 25 parties', 'wins', 25] },
    { id: 'dino', cat: 'animaux', nom: 'Dinosaure', c: '#4CAF50', extra: 'spikes', motif: taches('#4CAF50', '#2E7D32', 16, [[8, 0, 5.5]]), mission: ['Joue 20 parties', 'games', 20] },
    { id: 'souris', cat: 'animaux', nom: 'Souris', c: '#A3A8BF', ear: '#A3A8BF', extra: 'mouse', motif: pois('#A3A8BF', '#B9BDD1', 20, 3), trace: fromage, mission: ['Ferme 50 boucles', 'loops', 50] },
    { id: 'chien', cat: 'animaux', nom: 'Chien', c: '#C68A4E', extra: 'dog', motif: pois('#C68A4E', '#A86B33', 26, 6), trace: taches('#8B5A2B', '#6E4420', 28, [[8, 8, 4], [21, 20, 5]]), mission: ['Joue 3 parties', 'games', 3] },

    { id: 'bolide', cat: 'vehicules', nom: 'Bolide', c: '#E63B2E', motif: bandesH([['#E63B2E', 8], ['#FFFFFF', 3], ['#E63B2E', 3], ['#FFFFFF', 3], ['#E63B2E', 7]]), mission: ['Gagne une partie en moins de 2 minutes', 'fast120', 1] },
    { id: 'taxi', cat: 'vehicules', nom: 'Taxi', c: '#FFD23F', motif: damier(8, '#FFD23F', '#0E1128'), mission: ['Trace 10 km de peinture', 'km', 10, ' km'] },
    { id: 'police', cat: 'vehicules', nom: 'Police', c: '#2453D6', motif: bandesV([['#2453D6', 20], ['#FFFFFF', 20]]), mission: ['Efface 20 adversaires', 'kills', 20] },
    { id: 'pompiers', cat: 'vehicules', nom: 'Pompiers', c: '#E63B2E', motif: bandesH([['#E63B2E', 10], ['#FFD23F', 4], ['#E63B2E', 10]]), mission: ['Reprends 30 % de terrain à tes adversaires', 'stolen', 30, ' %'] },
    { id: 'tracteur', cat: 'vehicules', nom: 'Tracteur', c: '#3BAA4A', motif: diag(20, 5, '#3BAA4A', '#FFD23F', true), mission: ['Gagne 5 parties', 'wins', 5] },
    { id: 'bus', cat: 'vehicules', nom: 'Bus scolaire', c: '#FFB000', motif: bandesH([['#FFB000', 14], ['#0E1128', 4]]), mission: ['Joue 30 parties', 'games', 30] },

    { id: 'pasteque', cat: 'aliments', nom: 'Pastèque', c: '#FF4F6D', extra: 'rind', motif: pois('#FF4F6D', '#0E1128', 22, 2.6), mission: ['Gagne 3 parties d’affilée', 'bestStreak', 3] },
    { id: 'fraise', cat: 'aliments', nom: 'Fraise', c: '#E63B2E', motif: pois('#E63B2E', '#FFE48A', 14, 2), mission: ['Atteins 75 % du terrain', 'maxPct', 75, ' %'] },
    { id: 'pizza', cat: 'aliments', nom: 'Pizza', c: '#F7B538', motif: pois('#F7B538', '#C8352B', 30, 7), mission: ['Gagne avec 3 avatars différents', 'winAv', 3] },
    { id: 'donut', cat: 'aliments', nom: 'Donut', c: '#FF8FC7', motif: taches('#FF8FC7', '#2EC4F1', 18, [[4.5, 4.5, 2.2], [13.5, 13.5, 2.2, '#FFD23F'], [13.5, 4.5, 2.2, '#F4F1FF']]), mission: ['Ferme 3 boucles en 10 secondes', 'quick', 1] },
    { id: 'kiwi', cat: 'aliments', nom: 'Kiwi', c: '#7CC242', motif: pois('#7CC242', '#0E1128', 16, 2), mission: ['Débloque 2 autres aliments', 'foodUnlocked', 2] },
    { id: 'myrtille', cat: 'aliments', nom: 'Myrtille', c: '#4B3FA8', motif: pois('#4B3FA8', '#7A6FE0', 20, 3.5), mission: ['Débloque 20 avatars', 'unlocked', 20] },
    { id: 'bonbon', cat: 'aliments', nom: 'Bonbon', c: '#FF4F9A', extra: 'stick', motif: diag(20, 10, '#FFFFFF', '#FF4F9A'), mission: ['Efface 3 adversaires dans une même partie', 'maxKills', 3] },
    { id: 'hamburger', cat: 'aliments', nom: 'Hamburger', c: '#E8A23A', extra: 'burger', motif: bandesH([['#E8A23A', 9], ['#5BCB4A', 3], ['#6B3A1F', 7], ['#FFD23F', 3]]), mission: ['Joue 10 parties avec un aliment', 'foodGames', 10] },
    { id: 'banane', cat: 'aliments', nom: 'Banane', c: '#FFE135', extra: 'banana', motif: pois('#FFE135', '#F2CC1F', 20, 2.5), trace: uni('#FFE135'), mission: ['Atteins 30 % du terrain', 'maxPct', 30, ' %'] },

    { id: 'coeur', cat: 'rigolos', nom: 'Cœur', c: '#FF4F7A', extra: 'heart', motif: pois('#FF4F7A', '#FF8FAE', 22, 4), mission: ['Joue 7 jours différents', 'days', 7] },
    { id: 'fleur', cat: 'rigolos', nom: 'Fleur', c: '#FF6FAE', extra: 'flower', motif: pois('#FF8FC7', '#FFD23F', 22, 3.5), corps: uni('#FFD23F'), trace: feuilles, mission: ['Joue 3 jours différents', 'days', 3] },
    { id: 'caca', cat: 'rigolos', nom: 'Caca', c: '#7A4A2A', extra: 'swirl', motif: bandesH([['#7A4A2A', 11], ['#5E3820', 4]]), mission: ['Perds 10 parties', 'losses', 10] },

    { id: 'sapin', cat: 'noel', nom: 'Sapin', c: '#2E8B3A', extra: 'tree', motif: taches('#2E8B3A', '#FF5A4E', 30, [[8, 8, 3.5], [22, 20, 3.5, '#FFD23F'], [22, 6, 2.5, '#2EC4F1']]), trace: diag(24, 5, '#2E8B3A', '#FFD23F'), mission: ['Joue 1 partie en décembre', 'decGames', 1] },
    { id: 'bonhomme', cat: 'noel', nom: 'Bonhomme de neige', c: '#FFFFFF', extra: 'snowman', motif: pois('#FFFFFF', '#CFE8FF', 20, 3.5), mission: ['Joue 5 parties en décembre', 'decGames', 5] },
    { id: 'cadeau', cat: 'noel', nom: 'Cadeau', c: '#E63B2E', extra: 'gift', motif: croix('#E63B2E', '#2E8B3A', 32, 7), corps: uni('#E63B2E'), mission: ['Prends le carré bonus 3 fois', 'bonus', 3] },
    { id: 'sucre', cat: 'noel', nom: 'Sucre d’orge', c: '#E63B2E', extra: 'cane', motif: diag(20, 10, '#FFFFFF', '#E63B2E'), mission: ['Gagne 2 parties en décembre', 'decWins', 2] },
    { id: 'renne', cat: 'noel', nom: 'Renne', c: '#8B5A2B', extra: 'reindeer', motif: pois('#8B5A2B', '#A9743F', 24, 5), trace: taches('#8B5A2B', '#FFFFFF', 30, [[8, 8, 2], [22, 19, 2.5]]), mission: ['Gagne une partie en niveau Difficile', 'winsDifficile', 1] },
    { id: 'perenoel', cat: 'noel', nom: 'Père Noël', c: '#D62839', extra: 'santa', motif: taches('#D62839', '#FFFFFF', 28, [[7, 7, 3], [21, 20, 2.5]]), corps: uni('#D62839'), trace: bandesH([['#D62839', 8], ['#FFFFFF', 5]]), mission: ['Débloque les 5 autres avatars de Noël', 'noelUnlocked', 5] }
  ];
  var CATS = [['tous', 'Tous'], ['couleurs', 'Couleurs'], ['animaux', 'Animaux'], ['vehicules', 'Véhicules'], ['aliments', 'Aliments'], ['rigolos', 'Rigolos'], ['noel', 'Noël 🎄']];
  function avatarParId(id) { for (var i = 0; i < AV.length; i++) if (AV[i].id === id) return AV[i]; return null; }

  // tuiles et motifs mis en cache
  var tuiles = {};
  function laTuile(av, sorte) {
    var k = av.id + ':' + sorte;
    if (!tuiles[k]) {
      var f = sorte === 'trace' ? (av.trace || av.motif) : sorte === 'corps' ? (av.corps || av.motif) : av.motif;
      tuiles[k] = f();
    }
    return tuiles[k];
  }
  var motifsParCtx = new WeakMap();
  function motif(ctx, av, sorte) {
    var m = motifsParCtx.get(ctx); if (!m) { m = {}; motifsParCtx.set(ctx, m); }
    var k = av.id + ':' + sorte;
    if (!m[k]) {
      m[k] = ctx.createPattern(laTuile(av, sorte), 'repeat');
      if (m[k].setTransform && window.DOMMatrix) m[k].setTransform(new DOMMatrix().scale(1 / HD));
    }
    return m[k];
  }

  // ——— Dessin d'un avatar (mêmes proportions que les maquettes : corps de rayon 44) ———
  function dessinerAvatar(ctx, av, x, y, r, o) {
    o = o || {};
    var s = r / 44, anneau = o.anneau || '#F4F1FF', ep = Math.max(2, 5 * s);
    function rond(cx, cy, rr, fond, trait) {
      ctx.beginPath(); ctx.arc(cx * s, cy * s, rr * s, 0, Math.PI * 2);
      if (fond) { ctx.fillStyle = fond; ctx.fill(); }
      if (trait) { ctx.lineWidth = ep; ctx.strokeStyle = trait; ctx.stroke(); }
    }
    function ovale(cx, cy, rx, ry, rot, fond, trait) {
      ctx.beginPath(); ctx.ellipse(cx * s, cy * s, rx * s, ry * s, rot || 0, 0, Math.PI * 2);
      if (trait) { ctx.lineWidth = ep; ctx.strokeStyle = trait; ctx.stroke(); }
      ctx.fillStyle = fond; ctx.fill();
    }
    function triangle(x1, x2, yb, xt, yt, fond) {
      ctx.beginPath(); ctx.moveTo(x1 * s, yb * s); ctx.lineTo(x2 * s, yb * s); ctx.lineTo(xt * s, yt * s); ctx.closePath();
      ctx.fillStyle = fond; ctx.fill();
    }
    function pave(x0, y0, w, h, rad, fond) {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x0 * s, y0 * s, w * s, h * s, rad * s); else ctx.rect(x0 * s, y0 * s, w * s, h * s);
      ctx.fillStyle = fond; ctx.fill();
    }
    function texte(t, tx, ty, taille, couleur) {
      ctx.font = '700 ' + (taille * s) + 'px Fredoka, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = couleur; ctx.fillText(t, tx * s, ty * s);
    }
    var ex = av.extra;
    ctx.save();
    ctx.translate(x, y);
    // ——— derrière le corps ———
    if (ex === 'mouse') {
      rond(-34, -36, 22, av.ear, anneau); rond(34, -36, 22, av.ear, anneau);
      rond(-34, -36, 12, '#FFB3C1'); rond(34, -36, 12, '#FFB3C1');
    } else if (ex === 'dog') {
      ovale(-40, -6, 13, 27, 0.3, '#7A4A2A', anneau); ovale(40, -6, 13, 27, -0.3, '#7A4A2A', anneau);
    } else if (ex === 'flower') {
      for (var pe = 0; pe < 6; pe++) { var an = pe * Math.PI / 3 - Math.PI / 2; rond(Math.cos(an) * 44, Math.sin(an) * 44, 22, '#FF6FAE', anneau); }
      for (pe = 0; pe < 6; pe++) { an = pe * Math.PI / 3 - Math.PI / 2; rond(Math.cos(an) * 44, Math.sin(an) * 44, 22, '#FF6FAE'); }
    } else if (av.ear) { rond(-33, -37, 17, av.ear, anneau); rond(33, -37, 17, av.ear, anneau); }
    if (ex === 'horn') {
      triangle(-10, 10, -32, 0, -76, '#F5C431');
      ctx.strokeStyle = '#D89E00'; ctx.lineWidth = Math.max(1, 2.5 * s);
      ctx.beginPath(); ctx.moveTo(-7 * s, -44 * s); ctx.lineTo(7 * s, -50 * s); ctx.moveTo(-4 * s, -56 * s); ctx.lineTo(4 * s, -60 * s); ctx.stroke();
    }
    if (ex === 'spikes') { triangle(-34, -12, -30, -23, -60, '#FF8A1F'); triangle(-11, 11, -38, 0, -68, '#FF8A1F'); triangle(12, 34, -30, 23, -60, '#FF8A1F'); }
    if (ex === 'cow') { pave(-21, -64, 11, 26, 5, '#F2E6C9'); pave(10, -64, 11, 26, 5, '#F2E6C9'); }
    if (ex === 'heart') {
      rond(-21, -24, 25, '#FF4F7A'); rond(21, -24, 25, '#FF4F7A');
      ctx.save(); ctx.translate(0, 26 * s); ctx.rotate(Math.PI / 4); ctx.fillStyle = '#FF4F7A'; ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-24 * s, -24 * s, 48 * s, 48 * s, 6 * s); else ctx.rect(-24 * s, -24 * s, 48 * s, 48 * s);
      ctx.fill(); ctx.restore();
    }
    if (ex === 'swirl') { ovale(0, -38, 34, 17, 0, '#6A3F22', anneau); ovale(0, -55, 18, 13, 0, '#7A4A2A', anneau); }
    if (ex === 'stick') pave(-4, 28, 8, 34, 4, '#F4F1FF');
    if (ex === 'banana') { ctx.save(); ctx.rotate(0.35); pave(-5, -62, 10, 22, 3, '#6B4423'); ctx.restore(); }
    if (av.cat === 'aliments' && !ex) { pave(-5, -60, 8, 20, 4, '#6B4423'); ovale(14, -54, 13, 7, -0.4, '#3BAA4A'); }
    // ——— les détails des véhicules, sur le toit ———
    if (av.id === 'bolide') { pave(-36, -58, 72, 9, 3, '#0E1128'); pave(-27, -51, 7, 12, 2, '#0E1128'); pave(20, -51, 7, 12, 2, '#0E1128'); }
    if (av.id === 'taxi') { pave(-22, -64, 44, 20, 5, '#0E1128'); pave(-19, -61, 38, 14, 3, '#FFD23F'); texte('TAXI', 0, -53.5, 11, '#0E1128'); }
    if (av.id === 'police') { pave(-23, -49, 46, 9, 3, '#0E1128'); pave(-19, -62, 17, 15, 6, '#2E7BFF'); pave(2, -62, 17, 15, 6, '#FF3B3B'); }
    if (av.id === 'pompiers') {
      pave(-38, -57, 76, 3, 1, '#C8CCDA'); pave(-38, -49, 76, 3, 1, '#C8CCDA');
      for (var bar = -38; bar <= 35; bar += 11) pave(bar, -57, 3, 11, 0, '#C8CCDA');
      pave(-7, -68, 14, 11, 5, '#2E7BFF');
    }
    if (av.id === 'tracteur') { pave(16, -62, 9, 26, 2, '#3A3F5C'); ovale(32, -67, 7, 6, 0, '#D9DCEB'); ovale(43, -72, 9, 7, 0, '#E8EAF3'); }
    if (av.id === 'bus') { pave(-32, -51, 11, 8, 4, '#FF8A1F'); pave(21, -51, 11, 8, 4, '#FF8A1F'); }
    // ——— Noël : derrière le corps ———
    if (ex === 'reindeer') {
      ctx.strokeStyle = '#8B5A2B'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-18 * s, -36 * s); ctx.lineTo(-32 * s, -74 * s); ctx.moveTo(-27 * s, -60 * s); ctx.lineTo(-44 * s, -66 * s);
      ctx.moveTo(18 * s, -36 * s); ctx.lineTo(32 * s, -74 * s); ctx.moveTo(27 * s, -60 * s); ctx.lineTo(44 * s, -66 * s);
      ctx.stroke();
      ovale(-38, -26, 11, 7, -0.5, '#8B5A2B'); ovale(38, -26, 11, 7, 0.5, '#8B5A2B');
    }
    if (ex === 'tree') {
      pave(-6, 36, 12, 18, 2, '#6B4423');
      ctx.fillStyle = '#FFD23F'; ctx.beginPath();
      for (var et = 0; et < 10; et++) { var ae = -Math.PI / 2 + et * Math.PI / 5, re = (et % 2 ? 6 : 14) * s; ctx.lineTo(Math.cos(ae) * re, -56 * s + Math.sin(ae) * re); }
      ctx.closePath(); ctx.fill();
    }
    if (ex === 'cane') {
      ctx.lineCap = 'round'; ctx.lineWidth = 11 * s;
      ctx.strokeStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(26 * s, -40 * s, 15 * s, Math.PI * 1.05, Math.PI * 2.05); ctx.stroke();
      ctx.strokeStyle = '#E63B2E'; ctx.lineWidth = 11 * s; ctx.setLineDash([7 * s, 7 * s]);
      ctx.beginPath(); ctx.arc(26 * s, -40 * s, 15 * s, Math.PI * 1.05, Math.PI * 2.05); ctx.stroke(); ctx.setLineDash([]);
    }
    if (ex === 'gift') { ovale(-12, -50, 12, 8, -0.3, '#2E8B3A'); ovale(12, -50, 12, 8, 0.3, '#2E8B3A'); rond(0, -47, 5, '#1F6B2A'); }
    // ——— le corps ———
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.save();
    var k = o.echelle || Math.max(.7, r / 30);
    ctx.scale(k, k);
    ctx.fillStyle = motif(ctx, av, 'corps');
    ctx.fill();
    ctx.restore();
    ctx.lineWidth = ep; ctx.strokeStyle = anneau; ctx.stroke();
    if (ex === 'rind') { ctx.beginPath(); ctx.arc(0, 0, r - 4.5 * s, 0, Math.PI * 2); ctx.lineWidth = 9 * s; ctx.strokeStyle = '#3BAA4A'; ctx.stroke(); }
    if (ex === 'burger') { for (var g = 0; g < 5; g++) ovale(-20 + g * 10, -32 + (g % 2) * 5, 2.5, 4, 0.3, '#FFF3D6'); }
    // ——— sur le corps ———
    if (ex === 'panda') {
      ovale(-15, -4, 14, 17, 0.35, '#0E1128'); ovale(15, -4, 14, 17, -0.35, '#0E1128');
      ovale(0, 23, 7, 4.5, 0, '#0E1128');
    }
    if (ex === 'cow') {
      ovale(0, 25, 26, 13, 0, '#FFB3C1');
      ovale(-10, 25, 3.5, 4.5, 0, '#B5536A'); ovale(10, 25, 3.5, 4.5, 0, '#B5536A');
    }
    if (ex === 'mouse') { ovale(0, 20, 5, 4, 0, '#FF8FAE'); }
    if (ex === 'dog') { ovale(18, -18, 12, 10, 0, '#8B5A2B'); ovale(0, 22, 8, 6, 0, '#0E1128'); }
    if (ex === 'banana') { ovale(-26, 26, 5, 3, 0.6, '#B88A1A'); ovale(24, -24, 4, 3, 0.4, '#B88A1A'); }
    // ——— Noël : sur le corps ———
    if (ex === 'gift') {
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - ep / 2, 0, Math.PI * 2); ctx.clip();
      pave(-6, -44, 12, 88, 0, '#2E8B3A'); pave(-44, -6, 88, 12, 0, '#2E8B3A');
      ctx.restore();
    }
    if (ex === 'santa') {
      ovale(0, 28, 31, 18, 0, '#FFFFFF');
      ctx.fillStyle = '#D62839'; ctx.beginPath(); ctx.moveTo(-30 * s, -36 * s); ctx.lineTo(30 * s, -36 * s); ctx.lineTo(28 * s, -70 * s); ctx.closePath(); ctx.fill();
      pave(-34, -44, 68, 13, 6, '#FFFFFF'); rond(28, -71, 8, '#FFFFFF');
    }
    if (ex === 'snowman') {
      pave(-34, -48, 68, 8, 3, '#0E1128'); pave(-21, -78, 42, 32, 4, '#0E1128'); pave(-21, -54, 42, 6, 0, '#E63B2E');
    }
    // les yeux
    var oy = (ex === 'cow') ? -8 : 0;
    if (o.content) {
      ctx.strokeStyle = '#0E1128'; ctx.lineWidth = Math.max(2, 5 * s); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-15 * s, (oy + 4) * s, 9 * s, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(15 * s, (oy + 4) * s, 9 * s, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else {
      ovale(-15, oy, 9, 12, 0, '#F4F1FF'); ovale(15, oy, 9, 12, 0, '#F4F1FF');
      var px = o.regard ? Math.cos(o.regard) * 3 : 0, py = o.regard ? Math.sin(o.regard) * 3 + 2 : 4;
      ovale(-15 + px, oy + py, 4.5, 5, 0, '#0E1128'); ovale(15 + px, oy + py, 4.5, 5, 0, '#0E1128');
    }
    if (ex === 'reindeer') { rond(0, 22, 8, '#E63B2E'); rond(-2.5, 19.5, 2.5, '#FF9A9A'); }
    if (ex === 'snowman') {
      ctx.fillStyle = '#FF8A1F'; ctx.beginPath(); ctx.moveTo(0, 12 * s); ctx.lineTo(0, 22 * s); ctx.lineTo(24 * s, 17 * s); ctx.closePath(); ctx.fill();
    }
    // ——— devant le corps ———
    if (av.id === 'bolide') { rond(0, 23, 11, '#FFFFFF'); texte('1', 0, 24, 15, '#E63B2E'); }
    if (av.id === 'bus') { pave(-22, 18, 44, 15, 3, '#0E1128'); texte('ÉCOLE', 0, 26, 9, '#FFD23F'); }
    if (av.cat === 'vehicules') {
      function roue(cx, cy, rr, jante) { rond(cx, cy, rr, '#0E1128'); rond(cx, cy, rr * .47, jante); }
      if (av.id === 'tracteur') { roue(-30, 32, 25, '#FFD23F'); roue(37, 44, 12, '#FFD23F'); }
      else { roue(-35, 41, 15, '#9AA0C8'); roue(35, 41, 15, '#9AA0C8'); }
    }
    ctx.restore();
  }

  function toileAvatar(canvas, av, r, o) {
    if (!canvas.dataset.w) {
      canvas.dataset.w = canvas.width; canvas.dataset.h = canvas.height;
      canvas.style.width = canvas.width + 'px'; canvas.style.height = canvas.height + 'px';
      canvas.width = canvas.width * DPR; canvas.height = canvas.height * DPR;
    }
    var w = +canvas.dataset.w, h = +canvas.dataset.h;
    var ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    dessinerAvatar(ctx, av, w / 2, h / 2 + r * 0.14, r, o);
  }

  // ——— Statistiques et missions ———
  var DEFAUT = { games: 0, wins: 0, losses: 0, streak: 0, bestStreak: 0, kills: 0, maxKills: 0, maxPct: 0, maxLoop: 0,
                 dist: 0, stolen: 0, bestTime: 0, winAv: [], days: [], animalGames: 0, foodGames: 0, loops: 0, quick: 0,
                 bestFacile: 0, bestNormal: 0, bestDifficile: 0,
                 decGames: 0, decWins: 0, bonus: 0, winsDifficile: 0 };
  var stats = Object.assign({}, DEFAUT, {});
  function valeur(st, cle, sauf) {
    switch (cle) {
      case 'fast180': return st.bestTime && st.bestTime < 180 ? 1 : 0;
      case 'fast120': return st.bestTime && st.bestTime < 120 ? 1 : 0;
      case 'km': return Math.floor(st.dist / 100) / 10;
      case 'winAv': return st.winAv.length;
      case 'days': return st.days.length;
      case 'unlocked': return AV.filter(function (a) { return a.id !== sauf && debloque(a, st, 1); }).length;
      case 'noelUnlocked': return AV.filter(function (a) { return a.cat === 'noel' && a.id !== sauf && debloque(a, st, 1); }).length;
      case 'foodUnlocked': return AV.filter(function (a) { return a.cat === 'aliments' && a.id !== sauf && a.mission && debloque(a, st, 1); }).length;
      default: return st[cle] || 0;
    }
  }
  function debloque(av, st, prof) {
    if (!av.mission) return true;
    if (prof && (av.mission[1] === 'unlocked' || av.mission[1] === 'foodUnlocked' || av.mission[1] === 'noelUnlocked')) return false;
    return valeur(st || stats, av.mission[1], av.id) >= av.mission[2];
  }
  function listeDebloques(st) { return AV.filter(function (a) { return debloque(a, st); }).map(function (a) { return a.id; }); }
  window.Avatars = { AV: AV, parId: avatarParId, dessiner: dessinerAvatar, motif: motif, liste: function (st) { return listeDebloques(Object.assign({}, DEFAUT, st)); } };
})();
