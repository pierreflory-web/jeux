/* Les fonds à acheter : 12 matières, chacune dans 12 couleurs. Dessinés ici, sans aucune image.
   Servent au sol de « Bille en tête » (couleurs pastel) et au fond du lanceur (mêmes couleurs, plus foncées, pour que les textes se lisent). */
window.FONDS = (() => {
  const matieres = {
    planches: { n: "Planches du saloon", p: 30 },
    pois: { n: "Tissu à pois", p: 20 }, carreaux: { n: "Tissu à carreaux", p: 20 }, moquette: { n: "Moquette", p: 25 }, bois: { n: "Parquet", p: 30 },
    sable: { n: "Sable", p: 30 }, herbe: { n: "Herbe fleurie", p: 35 }, neige: { n: "Neige", p: 40 }, marbre: { n: "Marbre et or", p: 50 },
    petales: { n: "Pétales de cerisier", p: 40 }, nuages: { n: "Nuages", p: 35 }, lune: { n: "Sol lunaire", p: 45 }
  };
  const couleurs = { // c : clair, f : foncé
    miel: { n: "Bois miel", c: "#e2ae74", f: "#6b4021" }, chocolat: { n: "Bois chocolat", c: "#a5704c", f: "#432717" },
    rose: { n: "Rose", c: "#ffc2d4", f: "#6e2650" }, corail: { n: "Corail", c: "#ffb9a3", f: "#75302b" }, peche: { n: "Pêche", c: "#ffd9b0", f: "#6b3f22" },
    jaune: { n: "Jaune", c: "#ffeba6", f: "#5f4a18" }, menthe: { n: "Menthe", c: "#bfead5", f: "#1b5447" }, turquoise: { n: "Turquoise", c: "#a6e4e6", f: "#165159" },
    ciel: { n: "Bleu ciel", c: "#bfdffb", f: "#234a7c" }, lavande: { n: "Lavande", c: "#d9ccf7", f: "#46307c" }, creme: { n: "Crème", c: "#fff3df", f: "#51424c" }, nuit: { n: "Bleu nuit", c: "#5b69b4", f: "#1d2350" },
    blanc: { n: "Blanc", c: "#ffffff", f: "#6f6f80" }, noir: { n: "Noir", c: "#3a3a44", f: "#0b0b10" }
  };
  const N = 512, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), css = (a, o = 1) => `rgba(${a.map(v => Math.round(v)).join(",")},${o})`;
  const mel = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  function hasard(g) { return () => { g = (g + 0x6D2B79F5) | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // bruit qui se répète sans couture
  function bruit(n, r) { const t = Array.from({ length: n * n }, r), s = k => k * k * (3 - 2 * k); return (x, y) => { x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y), u = s(x - i), v = s(y - j), g = (a, b) => t[((a % n) + n) % n + (((b % n) + n) % n) * n]; return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; }; }
  function dessine(m, c, sombre) {
    const k = document.createElement("canvas"); k.width = k.height = N;
    const x = k.getContext("2d"), r = hasard(4242 + m.length * 77), base = rgb(couleurs[c][sombre ? "f" : "c"]), fonce = sombre || c === "nuit" || c === "noir";
    const cl = mel(base, [255, 255, 255], fonce ? .16 : .55), so = c === "blanc" ? mel(base, [205, 205, 220], .3) : mel(base, fonce ? [8, 4, 20] : [120, 60, 90], fonce ? .3 : .2);
    x.fillStyle = css(base); x.fillRect(0, 0, N, N);
    const partout = (X, Y, m, f) => { for (const a of [-N, 0, N]) for (const b of [-N, 0, N]) if (X + a > -m && X + a < N + m && Y + b > -m && Y + b < N + m) { x.save(); x.translate(X + a, Y + b); f(); x.restore(); } };
    const rond = R => { x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill(); };
    const points = f => { const s = 256, q = document.createElement("canvas"); q.width = q.height = s; const y = q.getContext("2d"), d = y.createImageData(s, s); for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const v = f(i / s, j / s), o = (j * s + i) * 4; d.data[o] = v[0]; d.data[o + 1] = v[1]; d.data[o + 2] = v[2]; d.data[o + 3] = 255; } y.putImageData(d, 0, 0); x.imageSmoothingQuality = "high"; x.drawImage(q, 0, 0, N, N); };
    if (m === "pois") { x.fillStyle = css(cl); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) partout(i * 128 + (j % 2 ? 64 : 0) + 32, j * 128 + 64, 40, () => rond(27)); toile(x, so, .05); }
    else if (m === "carreaux") { x.fillStyle = css(cl, .55); for (let i = 0; i < 4; i++) { x.fillRect(i * 128, 0, 64, N); x.fillRect(0, i * 128, N, 64); } x.fillStyle = css(so, .35); for (let i = 0; i < 4; i++) { x.fillRect(i * 128 + 94, 0, 4, N); x.fillRect(0, i * 128 + 94, N, 4); } toile(x, so, .06); }
    else if (m === "moquette") { x.lineCap = "round"; x.lineWidth = 3.4; for (let i = 0; i < 9000; i++) { const X = r() * N, Y = r() * N, a = r() * 6.28, q = r(); x.strokeStyle = css(q < .5 ? so : cl, .18 + r() * .3); partout(X, Y, 9, () => { x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 7, Math.sin(a) * 7); x.stroke(); }); } }
    else if (m === "planches") { // planches verticales : veines qui contournent les nœuds, clous, fentes sombres
      const no = [[0, 58, 150], [1, 70, 390], [2, 50, 300], [3, 76, 70], [0, 84, 420]], ec = (d) => { d = ((d % N) + N) % N; return d > N / 2 ? d - N : d; };
      for (let j = 0; j < 4; j++) { const X = j * 128; x.save(); x.beginPath(); x.rect(X, 0, 128, N); x.clip(); x.fillStyle = css(mel(base, j % 2 ? cl : so, [.16, .3, .3, .1][j])); x.fillRect(X, 0, 128, N);
        for (let l = 0; l < 17; l++) { const a = X + 3 + l * 7.7, ph = r() * 6.28; x.strokeStyle = css(l % 5 === 2 ? cl : so, l % 5 === 2 ? .3 : .2 + r() * .4); x.lineWidth = .9 + r() * 2.2; x.beginPath();
          for (let i = 0; i <= 64; i++) { const Y = i * 8; let q = a + Math.sin(Y / N * 6.283 + ph * .2 + j) * 3 + Math.sin(Y / N * 12.566 + j * 2) * 2; for (const [k, kx, ky] of no) if (k === j) { const dy = ec(Y - ky), dx = a - X - kx, e = Math.exp(-dy * dy / 900); q += (dx >= 0 ? 1 : -1) * 15 * e * Math.exp(-Math.abs(dx) / 26); } x.lineTo(q, Y); } x.stroke(); }
        for (const [k, kx, ky] of no) if (k === j) { x.save(); x.translate(X + kx, ky); x.scale(.72, 1); for (const [R, c2, o] of [[13, so, .55], [9.5, mel(base, so, .3), .9], [6.5, so, .95], [3, mel(so, [0, 0, 0], .45), 1]]) { x.fillStyle = css(c2, o); rond(R); } x.restore(); }
        x.restore(); const nr = mel(so, [0, 0, 0], .5); x.fillStyle = css(nr, .85); x.fillRect(X, 0, 4, N); x.fillStyle = css(cl, .35); x.fillRect(X + 4, 0, 2, N);
        for (const a of [22, 108]) for (const b of [22, 278]) { x.fillStyle = css(nr, .8); x.save(); x.translate(X + a, b); rond(4.6); x.fillStyle = css(cl, .7); x.translate(-1.2, -1.4); rond(1.6); x.restore(); } } }
    else if (m === "bois") {
      for (let j = 0; j < 4; j++) { const y0 = j * 128, dec = [90, 340, 200, 460][j];
        for (const [a, b] of [[dec - 512, dec - 256], [dec - 256, dec], [dec, dec + 256], [dec + 256, dec + 512]]) { const t = ((((a + 512) % 512) / 256 | 0) + j * 3) % 4; x.save(); x.beginPath(); x.rect(a, y0, b - a, 128); x.clip(); x.fillStyle = css(mel(base, t % 2 ? cl : so, [.1, .28, .3, .12][t])); x.fillRect(a, y0, 256, 128);
          for (let l = 0; l < 11; l++) { const Y = y0 + 6 + l * 11.6, h = 2 + (l * 7 + j * 5 + t) % 4; x.strokeStyle = css(so, .22 + (l % 3) * .1); x.lineWidth = 1.2 + (l % 3) * .8; x.beginPath(); for (let i = 0; i <= 32; i++) x.lineTo(a + i * 8, Y + Math.sin(i / 32 * 6.283 * (1 + l % 2) + l + t * 2) * h); x.stroke(); }
          x.restore(); x.fillStyle = css(so, .75); x.fillRect(a, y0, 3, 128); }
        x.fillStyle = css(so, .75); x.fillRect(0, y0, N, 3); x.fillStyle = css(cl, .4); x.fillRect(0, y0 + 3, N, 2); } }
    else if (m === "marbre") { const a = bruit(4, r), b = bruit(9, r), d = bruit(20, r), g = bruit(5, r), h = bruit(12, r), or = fonce ? [232, 184, 88] : [222, 170, 72];
      points((U, V) => { const u = U + (b(U, V) - .5) * .16 + (h(U, V) - .5) * .07, v = V + (b(V, U) - .5) * .16 + (h(V, U) - .5) * .07; const t = a(u, v) * .6 + b(u, v) * .3 + d(u, v) * .1, w = 1 - Math.min(1, Math.abs(t - .5) * 16), w2 = 1 - Math.min(1, Math.abs(t - .38) * 26), e = g(u, v) * .7 + h(u, v) * .3, o = 1 - Math.min(1, Math.abs(e - .52) * 62); let q = mel(base, cl, Math.max(0, Math.min(1, t * 1.5 - .2))); q = mel(q, so, w * .55 + w2 * .3); return mel(q, or, Math.max(0, o) * .9); }); }
    else if (m === "petales") { // pétales tombés, les uns sur les autres
      const bl = [255, 255, 255], tons = [mel(base, bl, fonce ? .1 : .3), mel(base, bl, fonce ? .22 : .62), mel(base, so, .35), mel(base, bl, fonce ? .34 : .85), mel(base, fonce ? bl : [255, 110, 160], .16)];
      x.fillStyle = css(mel(base, so, .3)); x.fillRect(0, 0, N, N);
      for (let i = 0; i < 1250; i++) { const X = r() * N, Y = r() * N, a = r() * 6.283, t = 9 + r() * 9, e = .55 + r() * .45, q = tons[(r() * 5) | 0];
        partout(X, Y, 24, () => { x.rotate(a); x.scale(1, e); const f = () => { x.beginPath(); x.moveTo(0, t); x.bezierCurveTo(-t * .95, t * .3, -t * .75, -t * .95, -t * .16, -t * .92); x.lineTo(0, -t * .68); x.lineTo(t * .16, -t * .92); x.bezierCurveTo(t * .75, -t * .95, t * .95, t * .3, 0, t); x.fill(); };
          x.save(); x.translate(1.6, 2.2); x.fillStyle = css(so, .3); f(); x.restore(); x.fillStyle = css(q); f(); x.strokeStyle = css(mel(q, so, .5), .35); x.lineWidth = 1; x.beginPath(); x.moveTo(0, t * .8); x.lineTo(0, -t * .4); x.stroke(); }); } }
    else if (m === "nuages") { // petits nuages ronds sur un ciel doux
      const g = [[70, 80, 1.05], [300, 50, .8], [440, 190, 1.1], [190, 230, .9], [40, 330, .85], [330, 340, 1.15], [150, 440, 1], [470, 440, .8]], bl = mel(base, [255, 255, 255], fonce ? .3 : .86);
      for (const [X, Y, k] of g) for (const [dy, c2, o] of [[7, so, .28], [0, bl, 1]]) partout(X, Y, 100, () => { x.scale(k, k); x.fillStyle = css(c2, o); for (const [a, b, R] of [[-34, 6, 17], [-15, -7, 23], [12, -11, 26], [35, 4, 19], [0, 9, 20], [-20, 12, 14], [20, 12, 15]]) { x.beginPath(); x.arc(a, b + dy, R, 0, 7); x.fill(); } });
      x.fillStyle = css(bl, .8); for (let i = 0; i < 26; i++) partout(r() * N, r() * N, 6, () => rond(1.6 + r() * 1.8)); }
    else if (m === "lune") { // poussière de lune, cratères éclairés du même côté et petits cailloux
      const a = bruit(4, r), b = bruit(11, r), g = c === "blanc" ? mel(base, [196, 192, 212], .55) : base, om = mel(g, fonce ? [4, 2, 14] : [72, 62, 104], fonce ? .45 : .42), lu = mel(g, [255, 255, 255], fonce ? .3 : .75);
      points((u, v) => { const t = a(u, v) * .65 + b(u, v) * .35; return mel(mel(g, lu, Math.max(0, t - .45) * .9), om, Math.max(0, .5 - t) * .7 + r() * .07); });
      const cr = [[120, 130, 74], [370, 90, 46], [330, 330, 92], [90, 400, 52], [215, 260, 27], [480, 230, 34], [230, 470, 30], [440, 470, 24], [30, 250, 20], [240, 30, 18], [180, 345, 14], [430, 165, 13]]; for (let i = 0; i < 46; i++) cr.push([r() * N, r() * N, 3 + r() * 8]);
      for (const [X, Y, R] of cr) partout(X, Y, R * 1.5, () => { const h = x.createRadialGradient(0, 0, R * .8, 0, 0, R * 1.42); h.addColorStop(0, css(lu, .75)); h.addColorStop(1, css(lu, 0)); x.fillStyle = h; rond(R * 1.42); const f = x.createLinearGradient(-R * .7, -R * .7, R * .7, R * .7); f.addColorStop(0, css(om, .95)); f.addColorStop(.55, css(mel(g, om, .45), .95)); f.addColorStop(1, css(mel(g, lu, .35), .95)); x.fillStyle = f; rond(R); x.lineWidth = Math.max(1, R * .09); x.strokeStyle = css(lu, .95); x.beginPath(); x.arc(0, 0, R, .1, 1.5); x.stroke(); x.strokeStyle = css(mel(om, [0, 0, 0], .15), .7); x.beginPath(); x.arc(0, 0, R, 3.3, 4.6); x.stroke(); if (R > 40) { x.fillStyle = css(lu, .5); x.beginPath(); x.arc(R * .1, R * .1, R * .13, 0, 7); x.fill(); } });
      for (let i = 0; i < 70; i++) partout(r() * N, r() * N, 8, () => { const R = 1 + r() * 2.4; x.fillStyle = css(om, .7); x.save(); x.translate(R * .6, R * .6); rond(R); x.restore(); x.fillStyle = css(lu, .95); rond(R); }); }
    else if (m === "sable") { const a = bruit(4, r), b = bruit(7, r); points((u, v) => { const s = Math.sin((v * 9 + a(u, v) * 1.6 + b(u, v) * .5) * 6.283); return mel(mel(base, cl, Math.max(0, s) * .5), so, Math.max(0, -s) * .5 + r() * .16); }); }
    else if (m === "neige") { const a = bruit(4, r), b = bruit(8, r); points((u, v) => { const t = a(u, v) * .7 + b(u, v) * .3; return mel(mel(base, [255, 255, 255], fonce ? .12 + t * .3 : .35 + t * .6), so, Math.max(0, .42 - t) * .6); }); x.fillStyle = "#fff"; for (let i = 0; i < 110; i++) { x.globalAlpha = .35 + r() * .6; const R = 1 + r() * 2.6; partout(r() * N, r() * N, 14, () => { rond(R); if (R > 3.1) { x.fillRect(-9, -.8, 18, 1.6); x.fillRect(-.8, -9, 1.6, 18); } }); } x.globalAlpha = 1; }
    else if (m === "herbe") { x.lineCap = "round"; for (let i = 0; i < 5200; i++) { const X = r() * N, Y = r() * N, a = -1.57 + (r() - .5) * 1.3, l = 10 + r() * 13, q = r(); x.strokeStyle = css(mel(base, q < .5 ? so : cl, .3 + r() * .7), .8); x.lineWidth = 2 + r() * 1.6; partout(X, Y, 26, () => { x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(Math.cos(a) * l * .3, -l * .6, Math.cos(a) * l, Math.sin(a) * l); x.stroke(); }); }
      const fl = ["#ffffff", "#ffd1e0", "#fff0a8", "#ffffff"]; for (let i = 0; i < 26; i++) partout(r() * N, r() * N, 14, () => { x.globalAlpha = sombre ? .5 : 1; x.fillStyle = fl[i % 4]; for (let p = 0; p < 5; p++) { x.beginPath(); x.arc(Math.cos(p * 1.257) * 6, Math.sin(p * 1.257) * 6, 4.6, 0, 7); x.fill(); } x.fillStyle = "#f3b63a"; rond(3.6); x.globalAlpha = 1; }); }
    return k;
  }
  function toile(x, c, o) { x.fillStyle = css(c, o * 2); for (let i = 0; i < N; i += 8) { x.fillRect(i, 0, 2, N); x.fillRect(0, i, N, 2); } }
  const faits = {};
  const tuile = (m, c, sombre) => faits[m + c + !!sombre] || (faits[m + c + !!sombre] = dessine(m, c, sombre));
  const urls = {};
  const url = (m, c, sombre, t = 256) => { const k = m + c + !!sombre + t; if (!urls[k]) { const q = document.createElement("canvas"); q.width = q.height = t; q.getContext("2d").drawImage(tuile(m, c, sombre), 0, 0, t, t); urls[k] = q.toDataURL("image/jpeg", .86); } return urls[k]; };
  const lis = s => { const [m, c] = String(s || "").split(":"); return Object.hasOwn(matieres, m) && Object.hasOwn(couleurs, c) ? [m, c] : null; };
  return { matieres, couleurs, tuile, url, lis };
})();
