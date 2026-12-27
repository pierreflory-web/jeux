/* Painting Further Away à deux.
   Chaque téléphone bouge son avatar tout seul et montre à l'autre, plusieurs fois par seconde, sa place, sa trace et ses cases.
   Chaque case garde l'heure à laquelle elle a été peinte : la peinture la plus récente gagne, donc les deux téléphones finissent toujours d'accord. */
window.Peinture = (function () {
  'use strict';
  const C = 36, R = 46, T = 10, N = C * R, VIT = 8.5, DEPART = 3000;
  const serre = g => { let s = '', v = g[0], n = 0; for (let i = 0; i <= N; i++) { if (i < N && g[i] === v) n++; else { s += (s ? ',' : '') + v + (n > 1 ? 'x' + n : ''); v = g[i]; n = 1; } } return s; };
  const ouvre = s => { const g = new Uint16Array(N); let i = 0; String(s).split(',').forEach(p => { const [v, n] = p.split('x'); g.fill(+v, i, i += +(n || 1)); }); return g; };
  let S = null, raf = 0;
  const M = { ouverts: ['tomate', 'lagon', 'menthe', 'citron', 'damier'], prefere: null, actif: () => !!S && !S.fini };

  const base = r => [18, r === 'a' ? 40 : 5];
  const chezMoi = i => S.g[i] && (S.g[i] > S.lg[i] || (S.g[i] === S.lg[i] && S.r === 'a'));
  const chezLui = i => S.lg[i] && !chezMoi(i);
  const pose = (x, y, r) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const u = Math.round(x) + a, v = Math.round(y) + b; if (u >= 0 && u < C && v >= 0 && v < R) S.g[v * C + u] = Math.max(temps(), S.lg[v * C + u] + 1); } S.neuf = true; };
  const temps = () => 2 + Math.max(0, Math.floor((S.heure() - S.t0 - DEPART) / 250));
  const pctDe = f => { let n = 0; for (let i = 0; i < N; i++) if (f(i)) n++; return Math.round(n * 1000 / N) / 10; };

  /* o = { cle, r, t0, duree, avMoi, avLui, heure(), vieMoi, vieLui, envoyer(vie) } */
  M.lancer = o => {
    if (S && S.cle === o.cle) return; M.arreter();
    const cv = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1); cv.width = C * T * dpr; cv.height = R * T * dpr; cv.style.cssText = 'display:block;width:100%;height:100%';
    const [bx, by] = base(o.r);
    S = Object.assign({ cv, x: cv.getContext('2d'), dpr, g: new Uint16Array(N), lg: new Uint16Array(N), px: bx + .5, py: by + .5, ang: o.r === 'a' ? -Math.PI / 2 : Math.PI / 2, but: null, tr: [], tid: 1, coupe: 0, gel: 0, lui: null, neuf: true, mot: '', motT: 0, av: performance.now(), pub: 0 }, o);
    [['a', o.r === 'a' ? S.g : S.lg], ['b', o.r === 'b' ? S.g : S.lg]].forEach(([q, g]) => { const [x, y] = base(q); for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) g[(y + b) * C + x + a] = 1; });
    if (o.vieMoi && o.vieMoi.k === o.cle) { S.g = ouvre(o.vieMoi.g); S.tid = o.vieMoi.tid + 1; S.coupe = o.vieMoi.c; rentrer(); }   // page rechargée : on reprend
    M.recevoir(o.vieLui); raf = requestAnimationFrame(boucle);
  };
  M.arreter = () => { cancelAnimationFrame(raf); S = null; };
  M.brancher = z => { if (S && z && S.cv.parentNode !== z) z.appendChild(S.cv); };
  M.recevoir = v => {
    if (!S || !v || v.k !== S.cle || (S.lui && v.n <= S.lui.n)) return;
    const av = S.lui; S.lui = v; S.lg = ouvre(v.g); S.ltr = v.tr; S.neuf = true; S.luiT = performance.now(); if (!av || Math.hypot(av.x - v.x, av.y - v.y) > 9) { S.lx = v.x; S.ly = v.y; }
    if (v.c === S.tid && S.tr.length) { S.tr = []; S.tid++; dire('Ta trace est coupée !'); rentrer(); S.gel = 1.2; }
    verifier();
  };
  const dire = m => { S.mot = m; S.motT = performance.now(); };
  /* retour à la case à moi la plus proche du milieu de mon terrain ; plus rien ? un petit coin tout neuf */
  const rentrer = () => { let sx = 0, sy = 0, n = 0; for (let i = 0; i < N; i++) if (chezMoi(i)) { sx += i % C; sy += Math.floor(i / C); n++; } if (!n) { const [x, y] = base(S.r); pose(x, y, 2); S.px = x + .5; S.py = y + .5; return; } sx /= n; sy /= n; let k = 0, m = 1e9; for (let i = 0; i < N; i++) if (chezMoi(i)) { const d = Math.hypot(i % C - sx, Math.floor(i / C) - sy); if (d < m) { m = d; k = i; } } S.px = k % C + .5; S.py = Math.floor(k / C) + .5; };
  const verifier = () => { for (let i = 0; i < N; i++) if (chezMoi(i)) return; S.tr = []; S.tid++; dire('Nouveau départ !'); rentrer(); };
  const prendre = () => {
    const tr = new Set(S.tr), vu = new Uint8Array(N), pile = [], va = i => { if (!vu[i] && !tr.has(i) && !chezMoi(i)) { vu[i] = 1; pile.push(i); } };
    for (let x = 0; x < C; x++) { va(x); va((R - 1) * C + x); } for (let y = 0; y < R; y++) { va(y * C); va(y * C + C - 1); }
    while (pile.length) { const i = pile.pop(), x = i % C; if (x) va(i - 1); if (x < C - 1) va(i + 1); if (i >= C) va(i - C); if (i < N - C) va(i + C); }
    const t = temps(); let n = 0; for (let i = 0; i < N; i++) if (!vu[i] && !chezMoi(i)) { S.g[i] = Math.max(t, S.lg[i] + 1); n++; }
    S.tr = []; S.tid++; S.neuf = true; if (n > N * .06) dire('Belle boucle !');
  };
  const avancer = dt => {
    if (S.gel > 0) { S.gel -= dt; return; }
    if (S.but != null) { let d = S.but - S.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); S.ang += Math.max(-8 * dt, Math.min(8 * dt, d)); }
    const pas = VIT * dt, k = Math.ceil(pas / .4);
    for (let q = 0; q < k; q++) {
      S.px = Math.max(.5, Math.min(C - .5, S.px + Math.cos(S.ang) * pas / k)); S.py = Math.max(.5, Math.min(R - .5, S.py + Math.sin(S.ang) * pas / k));
      const x = Math.floor(S.px), y = Math.floor(S.py), i = y * C + x, der = S.tr[S.tr.length - 1];
      if (chezMoi(i)) { if (S.tr.length) prendre(); }
      else if (i !== der) { if (der != null && der % C !== x && Math.floor(der / C) !== y) { const c = Math.floor(der / C) * C + x; if (!chezMoi(c) && !S.tr.includes(c)) S.tr.push(c); } if (!S.tr.includes(i)) S.tr.push(i); }   // la trace n'a jamais de trou en diagonale
      if (S.lui && S.ltr && S.coupe !== S.lui.tid && S.ltr.includes(i)) { S.coupe = S.lui.tid; S.ltr = []; dire('Tu as coupé sa trace !'); }
    }
  };
  const vie = () => ({ k: S.cle, n: Math.round(S.heure()), x: +S.px.toFixed(2), y: +S.py.toFixed(2), a: +S.ang.toFixed(2), tr: S.tr, tid: S.tid, c: S.coupe, g: serre(S.g) });
  M.vie = () => S ? vie() : null;
  M.resultat = () => { const m = pctDe(chezMoi), l = pctDe(chezLui); return S.r === 'a' ? { a: m, b: l } : { a: l, b: m }; };
  M.reste = () => S ? S.t0 + S.duree * 1000 - S.heure() : 0;

  const boucle = t => {
    if (!S) return; const dt = Math.min(.1, (t - S.av) / 1000); S.av = t; const att = S.t0 + DEPART - S.heure(), reste = M.reste();
    if (reste <= 0) S.fini = true; else if (att <= 0) avancer(dt);
    dessin(t, att); raf = requestAnimationFrame(boucle);
  };
  const dessin = (t, att) => {
    const x = S.x, A = window.Avatars, am = A.parId(S.avMoi), al = A.parId(S.avLui); x.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); x.fillStyle = '#f1eefa'; x.fillRect(0, 0, C * T, R * T);
    if (S.neuf) { S.pm = new Path2D(); S.pl = new Path2D(); for (let i = 0; i < N; i++) { const p = chezMoi(i) ? S.pm : S.lg[i] ? S.pl : null; if (p) p.rect(i % C * T, Math.floor(i / C) * T, T, T); } S.neuf = false; const a = document.getElementById('pMoi'), b = document.getElementById('pLui'); if (a) a.textContent = Math.round(pctDe(chezMoi)) + ' %'; if (b) b.textContent = Math.round(pctDe(chezLui)) + ' %'; }
    x.lineJoin = x.lineCap = 'round';
    [[S.pl, al], [S.pm, am]].forEach(([p, a]) => { x.fillStyle = x.strokeStyle = A.motif(x, a, 'motif'); x.lineWidth = 3; x.fill(p); x.stroke(p); });
    if (S.lui) { const s = (t - S.luiT) / 1000, tx = S.lui.x + Math.cos(S.lui.a) * VIT * Math.min(s, .8), ty = S.lui.y + Math.sin(S.lui.a) * VIT * Math.min(s, .8), k = att > 0 ? 0 : .16; S.lx += (Math.max(.5, Math.min(C - .5, tx)) - S.lx) * k; S.ly += (Math.max(.5, Math.min(R - .5, ty)) - S.ly) * k; }
    const trace = (tr, a, px, py) => { if (!tr || !tr.length) return; x.globalAlpha = .75; x.strokeStyle = A.motif(x, a, 'trace'); x.lineWidth = 11; x.beginPath(); tr.forEach((i, n) => x[n ? 'lineTo' : 'moveTo']((i % C + .5) * T, (Math.floor(i / C) + .5) * T)); x.lineTo(px * T, py * T); x.stroke(); x.globalAlpha = 1; };
    const [bx, by] = base(S.r === 'a' ? 'b' : 'a'), lx = S.lui ? S.lx : bx + .5, ly = S.lui ? S.ly : by + .5;
    trace(S.ltr, al, lx, ly); trace(S.tr, am, S.px, S.py);
    A.dessiner(x, al, lx * T, ly * T, 13, {}); if (!(S.gel > 0 && Math.floor(t / 120) % 2)) A.dessiner(x, am, S.px * T, S.py * T, 14, { anneau: '#ffd23f' });
    const gros = (m, y, z) => { x.font = 'bold ' + z + 'px Georgia,serif'; x.textAlign = 'center'; x.lineWidth = 7; x.strokeStyle = '#1b1f3b'; x.fillStyle = '#fff'; x.strokeText(m, C * T / 2, y); x.fillText(m, C * T / 2, y); };
    if (att > 0) gros(String(Math.min(3, Math.ceil(att / 1000))), 245, 80); else if (S.fini) gros('Terminé !', 240, 48); else if (t - S.motT < 1600 && S.mot) gros(S.mot, 60, 25);
  };

  // le doigt (ou la souris) montre la direction ; les flèches marchent aussi
  let o0 = null; const zone = e => S && !S.fini && e.target.closest && e.target.closest('#terrain');
  addEventListener('pointerdown', e => { if (zone(e)) { o0 = { x: e.clientX, y: e.clientY }; e.preventDefault(); } });
  addEventListener('pointermove', e => { if (!o0 || !S) return; const dx = e.clientX - o0.x, dy = e.clientY - o0.y, d = Math.hypot(dx, dy); if (d > 9) { S.but = Math.atan2(dy, dx); if (d > 34) { o0.x = e.clientX - dx * 34 / d; o0.y = e.clientY - dy * 34 / d; } } });
  addEventListener('pointerup', () => { o0 = null; }); addEventListener('pointercancel', () => { o0 = null; });
  addEventListener('keydown', e => { const k = { ArrowUp: -Math.PI / 2, ArrowDown: Math.PI / 2, ArrowLeft: Math.PI, ArrowRight: 0 }[e.key]; if (S && !S.fini && k != null) { S.but = k; e.preventDefault(); } });
  M.test = { serre, ouvre, etat: () => S };
  return M;
})();
