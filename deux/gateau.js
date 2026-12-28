/* Bataille de pâtissiers : les ingrédients et le dessin d'un gâteau (utilisé par le jeu et par l'Historique) */
(function (racine) {
  'use strict';
  const rayons = () => {
    return [
      ['etages', 'Étages', [['1 étage', '#ffe9b8'], ['2 étages', '#ffc98f'], ['3 étages', '#ff9e7a'], ['4 étages', '#e8647c']]],
      ['gateau', 'Gâteau', [['Vanille', '#eec27a'], ['Chocolat', '#6b3a22'], ['Myrtille', '#a87ad0'], ['Fraise', '#f58ba5'], ['Citron', '#ffe066'], ['Pistache', '#9cc66b'], ['Carotte', '#e2873d'], ['Noisette', '#b8804d'], ['Velours rouge', '#b3263a']]],
      ['creme', 'Crème', [['Fraise', '#ff9ec0'], ['Chantilly', '#fffdf5'], ['Menthe', '#8fd9bd'], ['Chocolat', '#8a5236'], ['Citron', '#fff08a'], ['Lavande', '#c9b0f2'], ['Ciel', '#9fd4f7'], ['Abricot', '#ffc08a'], ['Caramel', '#d79a4e']]],
      ['coulis', 'Coulis', [['Aucun', '#ffffff'], ['Chocolat', '#4a2415'], ['Caramel', '#b8650f'], ['Fruits rouges', '#b0123b'], ['Mangue', '#ff9d1f'], ['Bleu magique', '#2f6fe0']]],
      ['fruits', 'Fruits', [['Cerise', '#d9233f'], ['Fraise', '#f0364f'], ['Myrtille', '#3f4fa8'], ['Framboise', '#e0457b'], ['Kiwi', '#86c440'], ['Orange', '#ff9426'], ['Banane', '#ffe14d'], ['Raisin', '#7a3f9e'], ['Mûre', '#3a2350']]],
      ['bonbons', 'Bonbons', [['Vermicelles', '#ff6fb0'], ['Dragées', '#6fc7e8'], ['Étoiles', '#ffc928'], ['Cœurs', '#e8325f'], ['Pépites', '#4a2415'], ['Perles', '#ffffff'], ['Guimauves', '#ffd1e0'], ['Feuilles', '#4fae5a'], ['Diamants', '#8fe3f0']]],
      ['dessus', 'Tout en haut', [['Rien', '#ffffff'], ['Bougies', '#3f8fd0'], ['Étoile', '#ffc928'], ['Cœur', '#e8325f'], ['Fleur', '#ff6fb0'], ['Couronne', '#ffc928'], ['Drapeau', '#2f9e6b'], ['Chat', '#f0964a'], ['Arc-en-ciel', '#7a5cf0']]]
    ];
  };
  const dessin = g => {
    const R = R0, col = (k, i) => R.find(r => r[0] === k)[2][i][1], t = [], p = (d, f, s = 'none', w = 0) => t.push({ d, f, s, w });
    const rond = (a, b, r) => `M${a - r} ${b} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z `;
    const etoile = (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + i * Math.PI / 5; d += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1) + ' '; } return d + 'Z '; };
    const coeur = (x, y, r) => `M${x} ${y + r} C${x - 1.8 * r} ${y - 0.2 * r} ${x - r} ${y - 1.3 * r} ${x} ${y - 0.4 * r} C${x + r} ${y - 1.3 * r} ${x + 1.8 * r} ${y - 0.2 * r} ${x} ${y + r} Z `;
    const T = '#4a2416', bis = col('gateau', g.gateau), cre = col('creme', g.creme), n = g.etages + 1;
    p('M34 262 a145 13 0 1 0 290 0 a145 13 0 1 0 -290 0 Z', '#bccbd4'); p('M34 258 a145 13 0 1 0 290 0 a145 13 0 1 0 -290 0 Z', '#dde7ec');
    const dims = [[[236, 104]], [[236, 84], [150, 70]], [[240, 66], [172, 58], [104, 50]], [[248, 53], [192, 47], [136, 43], [84, 39]]][n - 1];
    let y = 260; const hauts = [], murs = [];
    dims.forEach(([l, h], k) => {
      const x = 179 - l / 2, y0 = y - h;
      p(`M${x} ${y0 + 8} H${x + l} V${y - 8} Q${x + l} ${y} ${x + l - 8} ${y} H${x + 8} Q${x} ${y} ${x} ${y - 8} Z`, bis, T, 1.5);
      p(`M${x + 1} ${y - h * 0.32} H${x + l - 1} V${y - h * 0.32 + 8} H${x + 1} Z`, cre);
      const gouttes = (base, tab, larg, coul, haut) => { const m = Math.round(l / larg), pas = l / m; let d = `M${x - 3} ${haut + 8} Q${x - 3} ${haut} ${x + 5} ${haut} H${x + l - 5} Q${x + l + 3} ${haut} ${x + l + 3} ${haut + 8} V${base} `; for (let i = m - 1; i >= 0; i--) d += `Q${x + pas * (i + 0.5)} ${base + tab[(i + k) % tab.length]} ${i ? x + pas * i : x - 3} ${base} `; p(d + 'Z', coul, T, 1.5); };
      gouttes(y0 + 13, [16, 24, 12, 20], 24, cre, y0 - 5);
      if (g.coulis) gouttes(y0 + 3, [10, 30, 6, 20, 34, 8], 17, col('coulis', g.coulis), y0 - 7);
      const nx = Math.floor((l - 24) / 27); for (let i = 0; i <= nx; i++) murs.push([x + 13 + i * (l - 26) / nx, i % 2 ? Math.min(y - 10, y - h * 0.32 + 15) : y - h * 0.32 - 6, i + k]);
      if (k < dims.length - 1) { const e = (l - dims[k + 1][0]) / 4; hauts.push([x + e, y0 - 13], [x + l - e, y0 - 13]); }
      else { const q = l > 200 ? [0.08, 0.22, 0.36, 0.64, 0.78, 0.92] : l > 120 ? [0.1, 0.28, 0.72, 0.9] : [0.14, 0.86]; q.forEach(v => hauts.push([x + l * v, y0 - 14])); }
      y = y0 - 5;
    });
    murs.forEach(([a, b], i) => {
      if (!g.bonbons.length) return; const z = g.bonbons[i % g.bonbons.length], C = ['#ff6fb0', '#2e8fc7', '#ffc928', '#3a9a55'];
      if (z === 0) { p(`M${a - 5} ${b - 3} l5 -4`, 'none', C[i % 4], 3.5); p(`M${a + 1} ${b + 4} l5 3`, 'none', C[(i + 1) % 4], 3.5); }
      if (z === 1) p(rond(a, b, 5), ['#6fc7e8', '#ff9ec0', '#ffe066', '#9cd67a'][i % 4], T, 1);
      if (z === 2) p(etoile(a, b, 8), '#ffc928', T, 1);
      if (z === 3) p(coeur(a, b, 6), '#e8325f', T, 1);
      if (z === 4) p(`M${a - 5} ${b + 4} L${a} ${b - 6} L${a + 5} ${b + 4} Z`, '#4a2415', '#fff3dc', 1);
      if (z === 5) p(rond(a - 4, b, 3.5) + rond(a + 4, b, 3.5), '#ffffff', '#a99', 1);
      if (z === 6) p(`M${a - 6} ${b - 5} h12 v10 h-12 Z M${a} ${b - 5} v10`, i % 2 ? '#ffd1e0' : '#ffffff', T, 1);
      if (z === 7) p(`M${a - 7} ${b + 4} Q${a - 4} ${b - 8} ${a + 7} ${b - 5} Q${a + 4} ${b + 7} ${a - 7} ${b + 4} Z`, '#4fae5a', T, 1);
      if (z === 8) p(`M${a - 6} ${b - 2} L${a - 3} ${b - 6} H${a + 3} L${a + 6} ${b - 2} L${a} ${b + 7} Z`, '#8fe3f0', T, 1);
    });
    hauts.forEach(([a, b], i) => {
      if (!g.fruits.length) return; const z = g.fruits[i % g.fruits.length];
      if (z === 0) { p(`M${a} ${b - 4} Q${a + 3} ${b - 15} ${a + 9} ${b - 17}`, 'none', '#3a7a35', 2); p(rond(a, b + 1, 8), '#d9233f', T, 1); }
      if (z === 1) { p(`M${a - 9} ${b - 4} Q${a} ${b - 10} ${a + 9} ${b - 4} Q${a + 7} ${b + 8} ${a} ${b + 10} Q${a - 7} ${b + 8} ${a - 9} ${b - 4} Z`, '#f0364f', T, 1); p(`M${a - 7} ${b - 6} L${a} ${b - 12} L${a + 7} ${b - 6} L${a} ${b - 3} Z`, '#3fa04a'); }
      if (z === 2) p(rond(a - 6, b + 3, 6) + rond(a + 6, b + 3, 6) + rond(a, b - 5, 6), '#3f4fa8', '#1f2a66', 1);
      if (z === 3) { p(rond(a, b + 1, 9), '#e0457b', T, 1); p(rond(a - 3, b - 2, 2) + rond(a + 3, b - 1, 2) + rond(a, b + 4, 2), '#ff9ec0'); }
      if (z === 4) { p(rond(a, b, 10), '#86c440', '#7a5230', 2); p(rond(a, b, 3.5), '#f4f8dc'); p(`M${a - 6} ${b} h0.1 M${a + 6} ${b} h0.1 M${a} ${b - 6} h0.1 M${a} ${b + 6} h0.1`, 'none', '#2c3a12', 2.5); }
      if (z === 5) { p(rond(a, b, 10), '#ff9426', '#d96a00', 2); p(`M${a - 8} ${b} H${a + 8} M${a - 4} ${b - 7} L${a + 4} ${b + 7} M${a + 4} ${b - 7} L${a - 4} ${b + 7}`, 'none', '#ffe0b0', 1.5); }
      if (z === 6) p(`M${a - 11} ${b - 6} Q${a} ${b + 8} ${a + 11} ${b - 6} Q${a + 6} ${b + 11} ${a} ${b + 10} Q${a - 7} ${b + 11} ${a - 11} ${b - 6} Z`, '#ffe14d', T, 1);
      if (z === 7) p(rond(a - 7, b - 3, 5) + rond(a + 7, b - 3, 5) + rond(a, b - 4, 5) + rond(a - 4, b + 4, 5) + rond(a + 4, b + 4, 5), '#7a3f9e', '#45205e', 1);
      if (z === 8) { p(rond(a, b + 1, 9), '#3a2350', '#1c0f2a', 1); p(rond(a - 3, b - 2, 2) + rond(a + 3, b - 1, 2) + rond(a, b + 4, 2), '#7a5a9a'); }
    });
    const h = y - 1, X = 179;
    if (g.dessus === 1) [-16, 0, 16].forEach((d, i) => { p(`M${X + d - 3.5} ${h} V${h - 28} H${X + d + 3.5} V${h} Z`, ['#3f8fd0', '#e0457b', '#3a9a55'][i], T, 1); p(`M${X + d} ${h - 46} Q${X + d + 8} ${h - 34} ${X + d} ${h - 30} Q${X + d - 8} ${h - 34} ${X + d} ${h - 46} Z`, '#ff9d1f', '#d95f00', 1); });
    if (g.dessus === 2) p(etoile(X, h - 21, 24), '#ffc928', T, 1.5);
    if (g.dessus === 3) p(coeur(X, h - 21, 20), '#e8325f', T, 1.5);
    if (g.dessus === 4) { p(`M${X} ${h} V${h - 14}`, 'none', '#3a7a35', 4); p([0, 1, 2, 3, 4].map(i => rond(+(X + 11 * Math.cos(i * 1.2566 - 1.57)).toFixed(1), +(h - 27 + 11 * Math.sin(i * 1.2566 - 1.57)).toFixed(1), 8)).join(''), '#ff6fb0', T, 1); p(rond(X, h - 27, 7), '#ffd53d', T, 1); }
    if (g.dessus === 5) { p(`M${X - 26} ${h} V${h - 30} L${X - 12} ${h - 16} L${X} ${h - 38} L${X + 12} ${h - 16} L${X + 26} ${h - 30} V${h} Z`, '#ffc928', T, 1.5); p(rond(X - 13, h - 7, 3) + rond(X + 13, h - 7, 3), '#e8325f'); p(rond(X, h - 7, 3), '#2f6fe0'); }
    if (g.dessus === 6) { p(`M${X} ${h} V${h - 46}`, 'none', T, 3); p(`M${X} ${h - 46} L${X + 32} ${h - 36} L${X} ${h - 24} Z`, '#2f9e6b', T, 1.5); }
    if (g.dessus === 7) { p(`M${X - 19} ${h - 20} L${X - 18} ${h - 42} L${X - 6} ${h - 33} H${X + 6} L${X + 18} ${h - 42} L${X + 19} ${h - 20} Q${X + 19} ${h} ${X} ${h} Q${X - 19} ${h} ${X - 19} ${h - 20} Z`, '#f0964a', T, 1.5); p(rond(X - 8, h - 19, 3) + rond(X + 8, h - 19, 3), '#120c22'); p(`M${X - 3} ${h - 13} H${X + 3} L${X} ${h - 9} Z`, '#e0457b'); }
    if (g.dessus === 8) ['#e8325f', '#ffc928', '#3a9a55', '#2f6fe0'].forEach((c, i) => { const r = 36 - i * 6; p(`M${X - r} ${h - 2} A${r} ${r} 0 0 1 ${X + r} ${h - 2}`, 'none', c, 6); });
    return t;
  };
  const R0 = rayons();
  const svg = (g, attr) => `<svg viewBox="24 0 310 282" ${attr || ''}>${dessin(g).map(p => `<path d="${p.d}" fill="${p.f}" stroke="${p.s}" stroke-width="${p.w}" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}</svg>`;
  racine.Gateau = { R: R0, svg };
})(typeof window !== 'undefined' ? window : globalThis);
