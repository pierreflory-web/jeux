// le capybara et sa salle de bain
function salle(toile, garde) {
  const A = atelier(toile, { fov: 27, pos: [.3, 1.3, 7.7], vise: [0, .62, 0], garde }), { s } = A;
  const poil = velours("#d99a5f"), poil2 = velours("#b67a48"), museau = velours("#f2c795", "#fff1dc"), noir = pate("#2b1a14", .15, { clearcoat: 1 }), blanc = pate("#ffffff", .25, { clearcoat: .8 }), rose = pate("#ff86a8", .5);
  // le mur de petits carreaux bombés
  const mur = new T.InstancedMesh(bloc(5, 20), pate("#b9efe8", .3, { clearcoat: .7 }), 120), o = new T.Object3D(); let n = 0;
  for (let y = 0; y < 10; y++) for (let x = 0; x < 12; x++) { o.position.set((x - 5.5) * .62, y * .62 - 1.5, -2.3); o.scale.set(.285, .285, .1); o.updateMatrix(); mur.setMatrixAt(n, o.matrix); mur.setColorAt(n++, new T.Color((x * 7 + y * 5) % 9 === 0 ? "#ffd7e4" : (x * 3 + y * 11) % 7 === 0 ? "#fff3c9" : "#ffffff")); }
   const fond = maille(new T.PlaneGeometry(12, 12), pate("#f4fffd", .8), [0, 1, -2.36]); s.add(mur, fond);
  // une fenêtre ronde : le jour ou la nuit
  const ciel = new T.MeshBasicMaterial({ color: "#8fd8ff" }), vitre = maille(new T.CircleGeometry(.62, 40), ciel, [1.42, 2.22, -2.12], [], 1, false), cadre = maille(new T.TorusGeometry(.66, .1, 16, 48), pate("#ffc2d6", .4), [1.42, 2.22, -2.1]);
  const astre = groupe(boule(pate("#ffd75a", .5, { emissive: "#ffb800", emissiveIntensity: .45 }), [1.5, 2.3, -2.05], [.2, .2, .05])), lune = groupe(boule(pate("#fff3b8", .5, { emissive: "#ffe98a", emissiveIntensity: .7 }), [1.5, 2.32, -2.05], [.19, .19, .05]), maille(new T.CircleGeometry(.17, 30), ciel, [1.6, 2.38, -1.99], [], 1, false), ...[[1.15, 2.5], [1.2, 2.0], [1.62, 1.92]].map(p => boule(pate("#fff3b8", .5, { emissive: "#ffe98a", emissiveIntensity: .8 }), [p[0], p[1], -2.08], .03)));
  const nuee = groupe(boule(blanc, [1.2, 2.02, -2.04], [.16, .1, .05]), boule(blanc, [1.35, 2.05, -2.04], [.15, .14, .05]), boule(blanc, [1.5, 2.01, -2.04], [.16, .09, .05]));
  s.add(vitre, cadre, astre, lune, nuee);
  // la baignoire, la mousse du bain, un gobelet et un canard en plastique
  const email = pate("#ffffff", .15, { clearcoat: 1 }), bain = pate("#ffc2d6", .25, { clearcoat: .9 });
  s.add(maille(bloc(5), bain, [0, -1.5, 1.2], [], [2.9, .72, .7]), maille(new T.CapsuleGeometry(.13, 5.2, 12, 30), email, [0, -.76, 1.55], [0, 0, PI / 2]));
  const savon = pate("#e6eefb", .35, { clearcoat: .7 }), tas = []; for (let i = 0; i < 110; i++) { const x = -1.8 + 3.6 * (i * 41 % 110) / 109, c = i * 37 % 11 / 11, b = boule(savon, [x, -.72 + c * .3 + Math.abs(x) * .05, .72 + (i * 23 % 7) / 7 * .75 - c * .2], .1 + (i * 29 % 9) / 9 * .12); b.userData.y = b.position.y; tas.push(b); s.add(b); }
  const gob = groupe(maille(new T.CylinderGeometry(.23, .19, .5, 32), pate("#b9a3f5", .3, { clearcoat: 1 }), [0, .25, 0]), maille(new T.TorusGeometry(.23, .03, 12, 32), pate("#b9a3f5", .3), [0, .5, 0], [PI / 2, 0, 0]), boudin(pate("#7fd6b6"), [.03, .2, 0], [.16, .8, .02], .035), boule(blanc, [.17, .84, .03], [.05, .1, .07], [0, 0, -.2], 4)); pose(gob, [-1.12, -.63, 1.6], [0, 0, 0]); gob.scale.setScalar(.92); s.add(gob);
  const jaune = pate("#ffd23f", .3, { clearcoat: .9 }), canard = groupe(boule(jaune, [0, .16, 0], [.27, .19, .2]), boule(jaune, [.15, .42, 0], .16), boule(pate("#ff9433"), [.32, .39, 0], [.09, .035, .07]), boule(noir, [.25, .47, .1], .026), boule(noir, [.25, .47, -.1], .026), boule(jaune, [-.24, .25, 0], [.08, .1, .1], [0, 0, .6])); pose(canard, [.98, -.5, 1.42], [0, .5 + PI, 0]); s.add(canard);
  s.add(boule(poil, [0, -.72, -.1], [1.0, 1.1, .8], [], 2.3), boule(museau, [0, -.5, .5], [.5, .5, .25], [], 2.3)); tete0();
  function tete0() { for (const [x, y, z, r] of [[-.8, -.1, .3, .12], [-.7, -.02, .4, .08], [-.9, -.2, .36, .09]]) s.add(boule(savon, [x, y, z], r)); }
  // la tête
  const tete = new T.Group(), T0 = (m, p, e, r, q) => { const b = boule(m, p, e, r, q); tete.add(b); return b; };
  T0(poil, [0, .2, 0], [.84, .84, .74], [], 2.35); T0(museau, [0, -.07, .4], [.63, .56, .56], [], 2.9); T0(poil, [0, .42, .3], [.5, .36, .4], [], 2.5);
  for (const [x, y, r, e] of [[0, 1.05, 0, .17], [-.1, 1.02, .45, .14], [.1, 1.02, -.45, .14]]) T0(poil2, [x, y, .12], [.055, e, .055], [.25, 0, r]);
  for (const k of [-1, 1]) {
    T0(poil2, [k * .66, .9, -.12], [.15, .145, .09], [0, 0, -k * .7]); T0(pate("#8a5a3c", .8), [k * .66, .9, -.05], [.085, .085, .04], [0, 0, -k * .7]);
    T0(pate("#ffa69d", .9), [k * .7, .12, .42], [.12, .09, .05], [0, k * .95, 0]); T0(noir, [k * .135, .3, .995], [.035, .05, .02], [0, 0, k * .5]); T0(poil2, [k * .47, .87, .49], [.085, .03, .03], [-.4, k * .5, k * .16]);
  }
  T0(pate("#8a5443", .3, { clearcoat: 1 }), [0, .31, .88], [.29, .15, .12], [], 2.7);
  const yeux = [-1, 1].map(k => { const g = groupe(boule(noir, [0, 0, 0], [.14, .165, .08]), boule(pate("#8a4f2b", .2, { clearcoat: 1 }), [0, -.05, .035], [.095, .08, .05]), boule(new T.MeshBasicMaterial({ color: "#fff" }), [-.04, .06, .072], [.055, .062, .02]), boule(new T.MeshBasicMaterial({ color: "#fff" }), [.055, -.055, .074], .026), boule(new T.MeshBasicMaterial({ color: "#fff" }), [-.065, -.045, .068], .012), boule(poil, [0, -.172, .0], [.17, .045, .08])); pose(g, [k * .49, .58, .59], [-.16, k * .5, 0]); tete.add(g); return g; });
  const clos = [-1, 1].map(k => { const g = tube(noir, [[-.14, -.03, 0], [-.06, .06, .02], [.06, .06, .02], [.14, -.03, 0]], .025); pose(g, [k * .49, .56, .66], [-.16, k * .5, 0]); tete.add(g); return g; });
  // la bouche : un creux, la langue et deux grandes dents
  const gorge = new T.Shape(); gorge.moveTo(-.33, .13); gorge.quadraticCurveTo(0, .03, .33, .13); gorge.quadraticCurveTo(.4, .15, .385, .05); gorge.bezierCurveTo(.33, -.32, -.33, -.32, -.385, .05); gorge.quadraticCurveTo(-.4, .15, -.33, .13);
  const gueule = groupe(maille(new T.ExtrudeGeometry(gorge, { depth: .1, bevelSize: .02, bevelThickness: .02, bevelSegments: 4, curveSegments: 24 }), pate("#8d3246", .55), [0, 0, -.06]), boule(pate("#ff8fa0", .4), [0, -.13, .05], [.17, .075, .05]), boule(blanc, [-.075, .035, .075], [.072, .085, .045], [], 3.5), boule(blanc, [.075, .035, .075], [.072, .085, .045], [], 3.5), ...[-1, 1].map(k => tube(poil2, [[k * .36, .1, .045], [k * .42, .14, .03], [k * .455, .2, -.01]], .022))); pose(gueule, [0, -.2, .95], [.14, 0, 0]); tete.add(gueule);
  const risette = groupe(tube(pate("#7a4630", .5), [[-.3, .08, -.02], [-.17, -.03, .03], [0, -.065, .045], [.17, -.03, .03], [.3, .08, -.02]], .026)); pose(risette, [0, -.16, .955], [.1, 0, 0]); tete.add(risette);
  const mousse = groupe(Array.from({ length: 26 }, (_, i) => { const a = i / 26 * PI * 2 * 1.02, d = i % 3; const b = boule(pate("#ffffff", .35, { clearcoat: .6 }), [Math.cos(a) * (.36 - d * .05), Math.sin(a) * (.22 - d * .04) - .06, .07 + d * .03], .065 + (i * 7 % 5) * .012); b.userData.s = b.scale.x; b.userData.o = (i * 11 % 26) / 26; return b; })); gueule.add(mousse);
  const bro = groupe(boudin(pate("#ff5f93", .25, { clearcoat: 1 }), [.02, 0, 0], [1.05, -.06, .05], .05), boule(pate("#ff5f93", .25), [-.1, 0, 0], [.19, .05, .075], [], 4), ...Array.from({ length: 10 }, (_, i) => boule(pate(i % 5 === 2 ? "#8fe0ff" : "#ffffff", .5), [-.23 + (i % 5) * .065, .09, i < 5 ? .03 : -.03], [.029, .085, .03], [], 4))), bras = new T.Group(); pose(bro, [0, 0, 0]);
  const patte = groupe(boudin(poil, [1.0, -.05, .05], [1.3, -1.75, -.35], .2), boule(poil2, [.93, -.05, .07], [.19, .17, .18], [], 2.4), ...[-1, 0, 1].map(k => boule(poil2, [.82, -.02 + k * .09, .17], [.09, .05, .07], [0, 0, .1])));
  bras.add(bro, patte); pose(bras, [0, -.18, 1.2], [0, .12, 0]); tete.add(bras);
  const eponge = groupe(boule(pate("#ffe07a", .85), [0, 0, 0], [.2, .27, .13], [], 4), ...[[-.08, .1], [.07, .15], [.02, -.02], [-.09, -.13], [.1, -.12]].map(p => boule(pate("#e9bd45", .9), [p[0], p[1], .125], [.03, .03, .012])), ...[[-.14, .2], [.02, .27], [.16, .17], [-.17, 0]].map((p, i) => boule(savon, [p[0], p[1], .08], .07 + i % 2 * .03))); pose(eponge, [.72, .03, .05], [0, 0, .15]); bras.add(eponge);
  const bonnet = groupe([[0, 1.02, .2, .2], [-.24, .98, .2, .17], [.25, .97, .17, .18], [-.42, .9, .12, .14], [.44, .9, .1, .13], [-.1, 1.16, .12, .17], [.14, 1.18, .1, .16], [0, 1.3, .08, .12], [-.12, .96, .36, .12], [.13, .97, .37, .11]].map(p => boule(savon, p.slice(0, 3), p[3]))); tete.add(bonnet);
  const chrome = pate("#dfe6f5", .12, { metalness: .75, clearcoat: 1 }), pomme = groupe(maille(new T.CylinderGeometry(.13, .4, .24, 48), chrome, [0, .1, 0]), maille(new T.CylinderGeometry(.4, .4, .05, 48), chrome, [0, -.03, 0]), maille(new T.CylinderGeometry(.35, .35, .02, 48), pate("#9fb4dc", .4), [0, -.06, 0]), tube(chrome, [[0, .2, 0], [-.05, .5, -.1], [-.4, .7, -.4], [-.9, .7, -.8]], .065)); pose(pomme, [-.98, 1.98, .9], [.15, 0, .5]); pomme.scale.setScalar(.95); s.add(pomme);
  const NG = 90, eau = new T.InstancedMesh(bloc(2, 12), new T.MeshPhysicalMaterial({ color: "#bfe9ff", transparent: true, opacity: .85, roughness: .05, clearcoat: 1 }), NG); eau.frustumCulled = false; s.add(eau);
  const mand = groupe(boule(pate("#ff9c33", .55), [0, 0, 0], [.27, .23, .27]), boudin(pate("#4f9e57"), [0, .2, 0], [.02, .3, 0], .022), boule(pate("#62bd6b"), [.13, .29, 0], [.14, .03, .07], [0, 0, .3])); pose(mand, [0, 1.22, .05]); tete.add(mand);
  pose(tete, [0, .82, 0]); s.add(tete);
  const verre = new T.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: .32, roughness: .03, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.5, depthWrite: false });
  const bulles = Array.from({ length: 12 }, (_, i) => { const b = boule(verre, [0, -9, 0], .06 + (i % 4) * .035); b.castShadow = b.receiveShadow = false; b.userData = { x: -1.5 + (i * 1.37) % 3, z: 1.1 + i % 3 * .25, v: .28 + i % 4 * .07, d: i * .61 }; s.add(b); return b; });
  const eclats = [[-.72, -.3, 1.15], [.68, -.12, 1.15], [.3, -.62, 1.2]].map(p => { const q = new T.Shape(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, d = i % 2 ? .045 : .17; q[i ? "lineTo" : "moveTo"](Math.sin(a) * d, Math.cos(a) * d); } const e = new T.Mesh(new T.ShapeGeometry(q), new T.MeshBasicMaterial({ color: "#fff6c2" })); e.position.set(...p); tete.add(e); return e; });
  let mont = 0, av = null;
  // t : secondes ; e : { joue, fini, part (0 à 1), nuit }
  A.image = (t, e) => {
    e = { joue: !!e.joue, fini: !!e.fini, nuit: !!e.nuit, douche: !!e.douche, part: e.part || 0 }; const j = e.joue ? 1 : 0, dt = av == null ? 0 : Math.min(.1, t - av); av = t; mont += ((e.fini ? 1 : 0) - mont) * (1 - Math.exp(-dt * 6));
    if (A.nuit !== e.nuit) { A.nuit = e.nuit; ciel.color.set(e.nuit ? "#4b4aa8" : "#8fd8ff"); astre.visible = nuee.visible = !e.nuit; lune.visible = e.nuit; A.sol.color.set(e.nuit ? "#d9ccff" : "#fff3e2"); A.sol.intensity = e.nuit ? 1.15 : 1.7; A.dos.color.set(e.nuit ? "#8f7bff" : "#ffc9e0"); mur.material.color.set(e.nuit ? "#8f94dd" : "#a8e6e2"); fond.material.color.set(e.nuit ? "#b9bdf0" : "#f4fffd"); }
    const b = Math.sin(t * 15) * j;
    bras.position.x = b * .1 + (j ? Math.sin(t * 1.1) * .1 : .02); bras.position.y = -.2 + (j ? Math.sin(t * .7) * .05 : 0); bras.rotation.z = b * .03; bras.visible = !e.fini;
    const dc = e.douche && !e.fini; bro.visible = !e.douche; eponge.visible = e.douche; gueule.visible = !dc; risette.visible = dc; pomme.visible = e.douche; bonnet.visible = dc; gob.visible = !e.douche; if (dc) { bras.position.set(.06 + Math.cos(t * 5) * .05 * j, -.02 + Math.sin(t * 5) * .13 * j, .98); bras.rotation.z = 0; }
    bonnet.children.forEach((m, i) => { m.scale.setScalar(Math.max(.0001, doux(e.part * 12 - i) * (.11 + (i * 7 % 5) * .02))); });
    eau.visible = dc && e.joue; if (eau.visible) { for (let i = 0; i < NG; i++) { const h = (t * (1.1 + i % 5 * .06) + i * .381) % 1, a = i * 2.4, r = Math.sqrt(i / NG) * .32; o.position.set(-.84 + Math.cos(a) * r + h * (.9 + Math.cos(a) * .35), 1.86 - h * 2.4 - h * h * .3, .95 + Math.sin(a) * r * (1 + h)); o.scale.set(.016, .07, .016); o.rotation.set(0, 0, .33); o.updateMatrix(); eau.setMatrixAt(i, o.matrix); } o.rotation.set(0, 0, 0); eau.instanceMatrix.needsUpdate = true; }
    tete.rotation.z = j ? Math.sin(t * 2.1) * .05 : Math.sin(t * .9) * .015; tete.rotation.y = j ? Math.sin(t * 1.1) * .09 : 0; tete.position.y = .82 + (e.fini ? Math.abs(Math.sin(t * 5)) * .1 * Math.max(0, 1 - (t - (A.t0 ??= t)) / 4) : Math.sin(t * 1.8) * .012); if (!e.fini) A.t0 = null;
    const cl = e.fini || (e.douche && j && t % 7 > 3.2) || t % 4.2 < .14; yeux.forEach(y => y.visible = !cl); clos.forEach(y => y.visible = cl);
    mousse.visible = !e.fini && !e.douche; mousse.children.forEach((m, i) => { const q = doux((e.part * 1.25 - m.userData.o) * 6); m.scale.setScalar(Math.max(.0001, m.userData.s * q * (1 + .1 * Math.sin(t * 6 + i) * j))); });
    mand.visible = e.fini; mand.position.y = 1.22 + (1 - mont) * 2.2; eclats.forEach((q, i) => { q.visible = e.fini; q.scale.setScalar(.7 + .5 * Math.sin(t * 4 + i * 2)); q.rotation.z = t * .6; });
    tas.forEach((m, i) => { m.position.y = m.userData.y + Math.sin(t * 1.5 + i * .6) * .012; }); canard.position.y = -.5 + Math.sin(t * 1.7) * .02; canard.rotation.z = Math.sin(t * 1.3) * .06;
    bulles.forEach((m, i) => { const u = m.userData, h = (t * u.v + u.d) % 1; m.visible = e.joue && !e.fini; m.position.set(u.x + Math.sin(t * 1.3 + i) * .12, -.7 + h * 3.6, u.z); });
    A.rend();
  };
  return A;
}
