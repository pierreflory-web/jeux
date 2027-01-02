/* Le rayon Santé en 3D : pâte à modeler, lumières douces. Partagé par Mes dents et Je bouge. */
const T = THREE, PI = Math.PI;
function atelier(toile, { fov = 28, pos = [0, 1, 6], vise = [0, 1, 0], ombre = true, garde = false } = {}) {
  const r = new T.WebGLRenderer({ canvas: toile, antialias: true, alpha: true, preserveDrawingBuffer: garde });
  r.setPixelRatio(Math.min(2, self.devicePixelRatio || 1)); r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NoToneMapping;
  r.shadowMap.enabled = ombre; r.shadowMap.type = T.PCFSoftShadowMap;
  const s = new T.Scene(), c = new T.PerspectiveCamera(fov, 1, .1, 60); c.position.set(...pos); c.lookAt(...vise);
  // un petit studio photo qui se reflète dans la pâte
  const st = new T.Scene(), m = (k, x) => new T.MeshBasicMaterial({ color: new T.Color(k).multiplyScalar(x), side: T.DoubleSide });
  st.add(new T.Mesh(new T.SphereGeometry(10, 24, 16), m("#f0e6f2", .78)));
  for (const [x, y, z, l, h, i, k] of [[-5, 6, 4, 5, 4, 5, "#fff6ea"], [6, 3, 3, 3, 5, 2.4, "#ffe3ee"], [0, 7, -5, 7, 3, 2.5, "#dff0ff"]]) { const p = new T.Mesh(new T.PlaneGeometry(l, h), m(k, i)); p.position.set(x, y, z); p.lookAt(0, 0, 0); st.add(p); }
  const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(st, .05).texture; pm.dispose();
  const sol = new T.DirectionalLight("#fff1dc", 1.75); sol.position.set(-3, 6.5, 5); sol.castShadow = ombre; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 7; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03;
  Object.assign(sol.shadow.camera, { left: -3.5, right: 3.5, top: 4, bottom: -2, near: 1, far: 18 }); s.add(sol);
  const dos = new T.DirectionalLight("#ffc9e0", .9); dos.position.set(4, 3, -4); s.add(dos);
  const a = { r, s, c, sol, dos, taille() { const b = toile.getBoundingClientRect(), w = Math.round(b.width), h = Math.round(b.height); if (w && h && (a.w !== w || a.h !== h)) { a.w = w; a.h = h; r.setSize(w, h, false); c.aspect = w / h; c.updateProjectionMatrix(); } }, rend() { a.taille(); r.render(s, c); } };
  return a;
}
const mats = {};
const pate = (k, rough = .5, plus = {}) => { const i = k + rough + JSON.stringify(plus); return mats[i] ||= new T.MeshPhysicalMaterial({ color: k, roughness: rough, clearcoat: .35, clearcoatRoughness: .45, ...plus }); };
// pelage : un velours avec de tout petits poils
let poilsT = null;
function velours(k, reflet = "#ffe0bd") {
  if (!poilsT) { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#808080"; x.fillRect(0, 0, 256, 256); let g = 7; const h = () => (g = g * 48271 % 2147483647) / 2147483647; x.lineCap = "round"; x.lineWidth = 1.3; for (let i = 0; i < 5200; i++) { const a = h() * 256, b = h() * 256, l = Math.round(70 + h() * 130); x.strokeStyle = `rgb(${l},${l},${l})`; x.beginPath(); x.moveTo(a, b); x.lineTo(a + h() * 5 - 2.5, b + 5 + h() * 5); x.stroke(); } poilsT = new T.CanvasTexture(c); poilsT.wrapS = poilsT.wrapT = T.RepeatWrapping; poilsT.repeat.set(5, 3); }
  return mats["v" + k] ||= new T.MeshPhysicalMaterial({ color: k, roughness: .85, bumpMap: poilsT, bumpScale: .012, sheen: 1, sheenRoughness: .45, sheenColor: reflet });
}
// boule plus ou moins carrée : p = 2 pour une boule, 4 pour un coussin
const geos = {};
function bloc(p = 2, n = 40) {
  const i = p + "-" + n; if (geos[i]) return geos[i];
  const g = new T.SphereGeometry(1, n, Math.round(n * .7)), P = g.attributes.position, N = g.attributes.normal, e = (v, q) => Math.sign(v) * Math.abs(v) ** q;
  for (let j = 0; j < P.count; j++) {
    const x = P.getX(j), y = P.getY(j), z = P.getZ(j), f = (Math.abs(x) ** p + Math.abs(y) ** p + Math.abs(z) ** p) ** (-1 / p), a = x * f, b = y * f, d = z * f;
    P.setXYZ(j, a, b, d); const v = new T.Vector3(e(a, p - 1), e(b, p - 1), e(d, p - 1)).normalize(); N.setXYZ(j, v.x, v.y, v.z);
  }
  return geos[i] = g;
}
const pose = (o, [x = 0, y = 0, z = 0] = [], [a = 0, b = 0, c = 0] = []) => { o.position.set(x, y, z); o.rotation.set(a, b, c); return o; };
const maille = (g, m, p, r, e, ombre = true) => { const o = pose(new T.Mesh(g, m), p, r); if (e) o.scale.set(...(Array.isArray(e) ? e : [e, e, e])); o.castShadow = ombre; o.receiveShadow = ombre; return o; };
const boule = (m, p, e, r, q = 2) => maille(bloc(q), m, p, r, e);
const boudin = (m, a, b, ep, n = 24) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), o = maille(new T.CapsuleGeometry(ep, d.length(), 8, n), m); o.position.copy(A).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return o; };
const tube = (m, pts, ep) => maille(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 40, ep, 10), m);
const groupe = (...l) => { const g = new T.Group(); l.flat(9).forEach(o => o && g.add(o)); return g; };
const doux = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const calme3 = matchMedia("(prefers-reduced-motion:reduce)").matches;
