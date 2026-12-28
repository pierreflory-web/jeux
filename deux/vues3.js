/* Jouer à deux — les écrans de jeux3.js. S'ajoute à vues2.js (mêmes règles d'écriture). */
window.DeuxVues3 = function (D, VUES) {
  'use strict';
  const J = D.JEUX, { V, X, COUP, CLE } = VUES, Gateau = window.Gateau;
  const bouton = (attr, txt, off) => `<button class="b" ${attr} ${off ? 'disabled' : ''}>${txt}</button>`, attend = c => 'On attend ' + c.esc(c.L) + '…';
  const champ = (c, k, ph, n) => `<input class="champ" id="u-${k}" data-u="${k}" maxlength="${n}" autocomplete="off" aria-label="${ph}" placeholder="${ph}" value="${c.esc(c.U[k] || '')}">`;

  // ——— Les petits chevaux ———
  const CH = { corps: 'M12 36C14 29 14 25 12 22L6 24C2 25 1 20 4 17L13 9L14 3L19 7C29 8 34 19 33 36Z', crin: 'M19 7C31 5 39 18 36 34C34 31 32 28 32 25C29 25 28 21 28 18C25 18 23 13 21 12C20 10 20 9 19 7Z', yeux: 'M13 14a2 2 0 1 0 4 0a2 2 0 1 0-4 0ZM5 20a1 1 0 1 0 2 0a1 1 0 1 0-2 0Z' };
  const cheval = (robe, crin) => `<svg viewBox="0 0 40 38" aria-hidden="true" style="display:block;width:76%"><path d="${CH.corps}" fill="${robe}" stroke="#23264d" stroke-width="1.8" stroke-linejoin="round"/><path d="${CH.crin}" fill="${crin}" stroke="#23264d" stroke-width="1.8" stroke-linejoin="round"/><path d="${CH.yeux}" fill="#23264d"/></svg>`;
  const anneau = i => i < 5 ? [0, 4 - i] : i < 13 ? [i - 4, 0] : i < 21 ? [8, i - 12] : i < 29 ? [28 - i, 8] : [0, 36 - i];
  const SIGNES = { 0: '🚩', 2: '🥕', 4: '💤', 6: '🎲', 8: '🛡️', 10: '💦', 12: '🔄', 14: '🎁' }, PASTEL = ['#ff9a9a', '#ffc08a', '#ffe58a', '#b8ec8f', '#93e8d8', '#9dc8ff', '#cdb2ff', '#ffb8de'];
  V.chevaux = c => {
    const { e, r, o, j } = c, P = J.chevaux, tour = j.tour === r && !c.fini, L = c.esc(c.L), pc = v => v / 3.6 + '%', robe = q => P.ROBES[j.c.robe[q]][0], crin = q => P.ROBES[j.c.crin[q]][0], N = e.h.a.length; let t = '';
    const enclos = (x, y, f, txt) => `<div style="position:absolute;left:${pc(x)};top:${pc(y)};width:${pc(112)};height:${pc(112)};border-radius:18px;background:${f};color:#23264d;text-align:center;font-size:14px;font-weight:bold;line-height:24px">${txt}</div>`;
    t += enclos(44, 44, robe('a'), 'Écurie') + enclos(204, 44, robe('b'), 'Écurie') + enclos(44, 204, '#ffe37a', 'Arrivés') + enclos(204, 204, '#ffb3d6', 'Arrivés');
    const cas = (x, y, f, b, s) => `<div style="position:absolute;left:${pc(x)};top:${pc(y)};width:${pc(38)};height:${pc(38)};box-sizing:border-box;border:3px solid ${b};border-radius:10px;background:${f};color:#23264d;font-size:min(4.8vw,19px);line-height:1;display:flex;align-items:center;justify-content:center">${s}</div>`;
    for (let i = 0; i < 32; i++) { const [x, y] = anneau(i); t += cas(x * 40 + 1, y * 40 + 1, i === 0 ? robe('a') : i === 16 ? robe('b') : PASTEL[i % 8], i % 16 ? '#fff' : '#23264d', SIGNES[i % 16] || ''); }
    ['a', 'b'].forEach(q => [0, 1, 2].forEach(k => { t += cas((q === 'b' ? 7 - k : 1 + k) * 40 + 1, 161, robe(q), '#fff', k + 1); }));
    t += '<div style="position:absolute;left:44.7%;top:44.7%;width:10.6%;height:10.6%;border-radius:50%;background:#fff;font-size:min(6vw,24px);line-height:1;display:flex;align-items:center;justify-content:center">🏆</div>';
    const lieu = (q, n, p) => { const g = q === 'b' ? 210 : 50; if (p < 0 || p > 34) return [g + n % 2 * 52, (p < 0 ? 0 : 160) + (N > 2 ? 66 + Math.floor(n / 2) * 44 : 84)]; const [x, y] = p > 31 ? [q === 'b' ? 39 - p : p - 31, 4] : anneau(P.place(p, q)); return [x * 40 - 2, y * 40 - 2]; };
    ['a', 'b'].forEach(q => e.h[q].forEach((p, n) => { const [x, y] = lieu(q, n, p), k = p >= 0 && p < 35 ? e.h[q].slice(0, n).filter(m => m === p).length : 0, ok = tour && q === r && e.peut.includes(n); t += `<button ${ok ? c.act({ ch: n }) : ''} aria-label="Cheval ${n + 1} de ${q === r ? 'toi' : L}" style="position:absolute;left:${pc(x + k * 7)};top:${pc(y - k * 7)};width:${pc(44)};height:${pc(44)};border:3px solid ${ok ? '#e0123c' : '#23264d'};border-radius:50%;background:${ok ? '#fff27a' : '#fff'};padding:0;display:flex;align-items:center;justify-content:center;${ok ? '' : 'pointer-events:none'}">${cheval(robe(q), crin(q))}</button>`; }));
    const m = e.mot, moi = m && m.r === r, S = moi ? 'Tu' : L, v = (a, b) => moi ? a : b;
    const s = !m ? 'Un 6 fait sortir un cheval de l\'écurie.' : ({ rien: S + v(' as', ' a') + ' fait ' + m.d + '. Il faut un 6 pour sortir.', choix: S + v(' as', ' a') + ' fait ' + m.d + '. ' + v('Touche le cheval à faire avancer.', 'Quel cheval va avancer ?'), avance: S + v(' avances', ' avance') + ' de ' + m.d + '.', sort: 'Un cheval ' + v('à toi', 'de ' + L) + ' sort de l\'écurie !', carotte: '🥕 Une carotte ! ' + S + v(' avances', ' avance') + ' de 3.', sieste: '💤 La sieste ! ' + S + v(' passeras', ' passera') + ' un tour.', relance: '🎲 ' + S + v(' relances', ' relance') + ' le dé !', abri: '🛡️ À l\'abri : personne ne peut le renvoyer.', plouf: '💦 Plouf ! ' + S + v(' recules', ' recule') + ' de 2.', echange: '🔄 Vos chevaux échangent leurs places !', personne: '🔄 Personne avec qui échanger.', bond: '🎁 Surprise : 4 cases de plus !', renfort: '🎁 Surprise : un autre cheval sort !', cadeau: '🎁 Surprise : ' + S + v(' rejoues', ' rejoue') + ' !', arrive: '🏆 Un cheval est arrivé !' }[m.quoi] || '') + (m.renvoi ? ' Hop ! Un cheval ' + v('de ' + L, 'à toi') + ' retourne à l\'écurie.' : '') + (m.dort ? ' 💤 ' + (m.dort === r ? 'Tu dors' : L + ' dort') + ', on saute son tour.' : '');
    return { s, c: `<div class="carreplat" style="background:#5fbf6b;border-radius:16px">${t}</div><div class="note" style="display:grid;grid-template-columns:1fr 1fr;gap:3px 8px;font-size:14px;line-height:1.3;text-align:left"><span>🎲 relance le dé</span><span>🔄 échange de place</span><span>🥕 avance de 3</span><span>💦 recule de 2</span><span>🎁 surprise !</span><span>💤 passe un tour</span><span>🛡️ à l'abri</span><span>🚩 départ</span></div>${c.fini ? '' : `<button class="b" ${tour && !e.peut.length ? c.act('de') : 'disabled'} style="min-height:66px;display:flex;align-items:center;justify-content:center;gap:14px;font-size:20px">${window.dessinDe(e.d, 44)}${!tour ? attend(c) : e.peut.length ? 'Choisis un cheval' : 'Lancer le dé'}</button>`}` };
  };

  // ——— Dessine et devine ———
  const ENC = [['#1b1b1b', 'Noir'], ['#2f9e4f', 'Vert'], ['#2f7bff', 'Bleu'], ['#f23b3b', 'Rouge'], ['#ff5a9d', 'Rose'], ['#ffcf2e', 'Jaune'], ['#8c4a20', 'Marron'], ['#ffffff', 'Gomme']];
  const chemin = p => { let d = 'M' + p[0] + ' ' + p[1]; if (p.length < 4) return d + 'h.1'; for (let i = 2; i < p.length; i += 2) d += 'L' + p[i] + ' ' + p[i + 1]; return d; };
  const trait = t => `<path d="${chemin(t.p)}" stroke="${ENC[t.c][0]}" stroke-width="${t.w}"/>`;
  CLE.dessine = e => e.i; COUP.dessine = U => ({ rep: U.rep });
  V.dessine = c => {
    const { e, r, U, j, act, loc, esc } = c, moi = j.tour === r, L = esc(c.L), mot = J.dessine.MOTS[e.l[e.i]], n = 'Dessin ' + (e.i + 1) + ' sur 6'; if (U.c == null) { U.c = 0; U.w = 7; U.t = null; }
    const l = moi && U.t ? U.t : e.t, vu = e.pause || c.fini, feuille = `<svg id="feuille" viewBox="0 0 360 300" role="img" aria-label="Le dessin" ${moi && !vu ? 'data-dessin="1"' : ''} fill="none" stroke-linecap="round" stroke-linejoin="round" style="display:block;width:100%;border-radius:20px;background:#fff;touch-action:none">${l.map(trait).join('')}</svg>`;
    const prop = e.prop.length ? `<div class="note">${e.prop.map(x => `« ${esc(x)} ? »`).join('<br>')}</div>` : '';
    if (vu) return { t: e.res === 'ok' ? 'Trouvé ! 🎉' : 'Temps écoulé !', s: 'C\'était ' + mot + '.', c: feuille };
    if (!moi) return { t: 'Que dessine ' + L + ' ?', s: n + ' · tu peux essayer autant que tu veux', c: feuille + champ(c, 'rep', 'Écris ce que tu vois', 40) + bouton('data-a="envoie" data-v="rep"', 'Proposer') + prop };
    return { t: 'À toi de dessiner', s: n + ' · ' + L + ' voit ton dessin', c: `<div class="note" style="background:#17254d;color:#fff">Dessine : <b style="font-size:21px">${mot}</b></div>${feuille}<div style="display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px">${ENC.map(([k, m], i) => `<button ${loc({ c: i })} aria-label="${m}" aria-pressed="${U.c === i}" style="height:44px;border:4px solid ${U.c === i ? '#17254d' : '#eef4ff'};border-radius:12px;background:${k};padding:0;font-size:18px">${i === 7 ? '🧽' : ''}</button>`).join('')}</div><div class="troiscol"><button class="b2" ${loc({ w: U.w === 7 ? 16 : 7 })}>Trait ${U.w === 7 ? 'fin' : 'épais'}</button><button class="b2" data-a="gommer" data-v="1">Annuler</button><button class="b2" data-a="gommer" data-v="0">Tout effacer</button></div>${prop || `<p class="petit">${L} n'a encore rien proposé.</p>`}` };
  };

  // ——— L'histoire à deux ———
  CLE.histoire = (e, r) => e.etape + e.l.length; COUP.histoire = (U, k) => k === 'pub' ? { pub: 1, titre: U.titre } : { phrase: U.phrase };
  V.histoire = c => {
    const { e, r, U, j, act, esc } = c, moi = j.tour === r, L = esc(c.L);
    const bulles = e.l.map(x => `<div style="width:84%;align-self:${x.r === r ? 'flex-start' : 'flex-end'};border-radius:16px;background:${x.r === r ? '#fff' : '#fbdcc8'};padding:9px 13px;font-size:17px;line-height:1.4;overflow-wrap:anywhere"><b style="display:block;font-size:14px">${x.r === r ? c.avaMoi + ' Toi' : c.avaLui + ' ' + L}</b>${esc(x.t)}</div>`).join('');
    const zone = (t, st) => `<div id="fil" style="flex:1;min-height:220px;max-height:52vh;overflow-y:auto;display:flex;flex-direction:column;gap:9px;${st || ''}">${t}</div>`, tout = zone(`<div style="font-size:18px;line-height:1.6;overflow-wrap:anywhere">${e.l.map(x => esc(x.t)).join(' ')}<p style="font-style:italic;font-size:16px;text-align:right;margin-top:10px">par ${esc(c.moi)} et ${L}</p></div>`, 'border-radius:16px;background:#fff;padding:16px');
    if (c.fini) return { t: e.titre || 'Fin de l\'histoire', s: '', c: tout };
    if (e.etape === 'ecrire') return { t: moi ? 'À toi d\'écrire' : L + ' écrit la suite…', s: e.l.length ? 'Une phrase chacun, autant que vous voulez.' : moi ? 'Écris la première phrase !' : L + ' commence l\'histoire.', c: zone(bulles || '<p class="petit" style="margin:auto">📖 La page est encore blanche…</p>') + (moi ? `<textarea class="champ" id="u-phrase" data-u="phrase" maxlength="200" aria-label="Ta phrase" placeholder="Écris la phrase suivante…" style="height:84px;padding:10px 12px;resize:none;font-size:17px">${esc(U.phrase || '')}</textarea><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><button class="b2" ${act({ finir: 1 })} ${e.l.length < 2 ? 'disabled style="opacity:.5"' : ''}>C'est la fin</button>${bouton('data-a="envoie"', 'Ajouter')}</div>` : '') };
    const mien = e.pub[r], sien = e.pub[c.o]; if (U.titre == null) U.titre = e.titre;
    return { t: mien ? attend(c) : sien ? L + ' veut la publier !' : 'Votre histoire est finie', s: 'Il faut être d\'accord tous les deux pour la publier.', c: (mien || sien ? `<h2 style="text-align:center;font-size:21px">${esc(e.titre)}</h2>` : '<b style="font-size:17px">Son titre</b>' + champ(c, 'titre', 'Le titre de votre histoire', 40)) + tout + (mien ? '' : bouton('data-a="envoie" data-v="pub"', '📖 ' + (sien ? 'Oui, on la publie !' : 'Publier dans le lanceur'))) + `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><button class="b2" ${act({ retour: 1 })}>Continuer à écrire</button><button class="b2" ${act({ pub: 0 })}>Ne pas publier</button></div>` };
  };

  // ——— Bataille de pâtissiers ———
  const nomIng = k => { const [a, i] = k.split(':'), q = Gateau.R.find(x => x[0] === a); return q[2][+i][0] + ' <small>(' + q[1].toLowerCase() + ')</small>'; };
  CLE.gateau = (e, r) => e.etape + !!(e.etape === 'enlever' ? e.m[r] : e.g[r]);
  V.gateau = c => {
    const { e, r, o, U, act, loc } = c, L = c.esc(c.L), R = Gateau.R;
    const onglets = (l, k) => `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px">${l.map(([t, i]) => `<button ${loc({ r: i })} aria-pressed="${k === i}" style="min-height:42px;border:0;border-radius:12px;background:${k === i ? '#4a2416' : '#f7cd9c'};color:${k === i ? '#fff' : '#4a2416'};font-size:15px;font-weight:bold;padding:0 12px">${t}</button>`).join('')}</div>`;
    const ing = (n, k, x, off, a) => `<button ${off ? '' : a} aria-pressed="${x}" style="min-height:48px;border:3px solid ${x ? '#a83232' : '#efcfa8'};border-radius:12px;background:${off === 2 ? '#f3dcc2' : x && c.e.etape === 'enlever' ? '#ffd9d0' : '#fff'};color:#4a2416;font-size:15px;line-height:1.1;padding:2px 5px;display:flex;align-items:center;justify-content:center;gap:6px;${off ? 'opacity:.55;' : ''}${off === 2 || x && c.e.etape === 'enlever' ? 'text-decoration:line-through' : ''}"><i style="width:15px;height:15px;flex:none;border-radius:50%;border:1px solid #4a2416;background:${k}"></i>${n}</button>`;
    const plaque = g => `<div style="border-radius:20px;background:#fff7ec">${Gateau.svg(g, 'role="img" aria-label="Gâteau" style="display:block;width:100%;max-height:36vh"')}</div>`;
    if (c.fini) return { t: 'Vos gâteaux', s: '', c: e.g.a && e.g.b ? plaque(e.g[r]) + `<p class="petit"><b>Le tien</b>, puis celui de ${L} :</p>` + plaque(e.g[o]) : '' };
    if (e.etape === 'enlever') {
      const l = U.m || (U.m = []); if (e.m[r]) return { t: attend(c), s: 'Tu as enlevé 3 ingrédients. Vous les découvrirez en même temps !', c: `<div class="note">✕ ${e.m[r].map(nomIng).join('<br>✕ ')}</div>` };
      const k = U.r || 4, q = R[k];
      return { t: 'Enlève 3 ingrédients à ' + L, s: L + ' ne pourra pas s\'en servir !', c: `<div class="troiscol">${[0, 1, 2].map(i => `<div style="min-height:76px;border:3px dashed #a83232;border-radius:16px;background:#fff7ec;padding:6px 4px;text-align:center;font-size:15px;line-height:1.2;display:flex;flex-direction:column;justify-content:center"><b style="color:#a83232;font-size:21px">${l[i] ? '✕' : '?'}</b>${l[i] ? nomIng(l[i]) : 'à choisir'}</div>`).join('')}</div>${onglets(R.map((x, i) => [x[1], i]).slice(1), k)}<div class="troiscol">${q[2].map(([n, f], i) => { const id = q[0] + ':' + i, x = l.includes(id); return J.gateau.peutOter(id) ? ing(n, f, x, !x && l.length > 2 ? 1 : 0, loc({ m: x ? l.filter(y => y !== id) : l.concat(id) })) : ''; }).join('')}</div>${bouton(act({ moins: l }), l.length < 3 ? 'Encore ' + (3 - l.length) + ' à enlever' : 'Passer en cuisine', l.length < 3)}` };
    }
    if (e.g[r]) return { t: attend(c), s: L + ' décore encore son gâteau.', c: plaque(e.g[r]) };
    const non = e.m[o]; if (!U.g) U.g = J.gateau.simple(non); const g = U.g, k = U.r || 0, [cle, , lst] = R[k], mul = Array.isArray(g[cle]);
    return { t: 'Fais le plus beau gâteau', s: L + ' t\'a enlevé : <b>' + non.map(x => nomIng(x).replace(/ <small.*/, '')).join(', ') + '</b>', c: plaque(g) + onglets(R.map((x, i) => [x[1] + (Array.isArray(g[x[0]]) ? ' ' + g[x[0]].length + '/3' : ''), i]), k) + `<div class="${cle === 'etages' ? 'deuxcol' : 'troiscol'}">${lst.map(([n, f], i) => { const x = mul ? g[cle].includes(i) : g[cle] === i, off = non.includes(cle + ':' + i) ? 2 : mul && !x && g[cle].length > 2 ? 1 : 0; return ing(n, f, x, off, loc({ g: { ...g, [cle]: mul ? x ? g[cle].filter(y => y !== i) : g[cle].concat(i) : i } })); }).join('')}</div>${mul ? '<p class="petit">3 maximum : enlève-en un pour changer.</p>' : ''}` + bouton(act({ g }), 'Présenter mon gâteau') };
  };
  /* quand le temps est presque fini, on envoie le gâteau tel qu'il est */
  VUES.trait = trait;
  VUES.auto = { gateau: (e, r, U) => e.etape === 'cuisine' && !e.g[r] && U.g ? { g: U.g } : null };

  // ——— Painting Further Away ———
  CLE.peinture = (e, r) => e.etape + !!e.av[r];
  V.peinture = c => {
    const { e, r, o, U, act, loc } = c, A = window.Avatars, L = c.esc(c.L), img = (id, w) => `<canvas data-avatar="${id}" width="${w}" height="${Math.round(w * 1.15)}" style="width:${w}px;height:${Math.round(w * 1.15)}px;display:block"></canvas>`;
    if (e.etape === 'choix') {
      if (e.av[r]) return { t: attend(c), s: 'Tu joues avec ' + A.parId(e.av[r]).nom + '.', c: `<div style="display:flex;justify-content:center;padding:30px 0">${img(e.av[r], 130)}</div>` };
      const ouverts = window.Peinture.ouverts, l = A.AV.filter(a => ouverts.includes(a.id)), pris = e.av[o]; if (!U.a || U.a === pris) U.a = (l.find(a => a.id === window.Peinture.prefere && a.id !== pris) || l.find(a => a.id !== pris)).id;
      return { t: 'Choisis ton avatar', s: pris ? L + ' a pris ' + A.parId(pris).nom + '.' : 'Ta peinture prendra ses couleurs.', c: `<div class="troiscol">${l.map(a => `<button ${a.id === pris ? 'disabled' : loc({ a: a.id })} aria-pressed="${U.a === a.id}" style="min-height:108px;border:3px solid ${U.a === a.id ? '#ffd23f' : '#3a4070'};border-radius:14px;background:#282d54;color:#fff;font-size:14px;line-height:1.2;padding:4px 2px;display:flex;flex-direction:column;align-items:center;justify-content:center;${a.id === pris ? 'opacity:.4' : ''}">${img(a.id, 56)}${a.nom}${a.id === pris ? '<small>pris</small>' : ''}</button>`).join('')}</div><p class="petit">Il y a ${A.AV.length} avatars. Pour en débloquer d'autres, réussis les missions du jeu tout seul.</p><div style="position:sticky;bottom:10px">${bouton(act({ av: U.a }), 'Jouer avec ' + A.parId(U.a).nom)}</div>` };
    }
    return { t: c.fini ? 'Partie terminée' : 'Peins le plus de terrain !', s: 'Toi <b id="pMoi">' + (e.pct ? e.pct[r] : 0) + ' %</b> · ' + L + ' <b id="pLui">' + (e.pct ? e.pct[o] : 0) + ' %</b>', c: '<div id="terrain" style="position:relative;width:100%;aspect-ratio:360/460;border-radius:18px;overflow:hidden;background:#f1eefa;touch-action:none"></div><p class="petit">Glisse ton doigt pour te diriger. Fais une boucle et reviens chez toi. Touche la trace de l\'autre pour la couper !</p>' };
  };
  X.peinture = c => c.e.pct ? (c.e.pct[c.r] + ' % contre ' + c.e.pct[c.o] + ' %').replace(/\./g, ',') : '';

  // ——— La tour de l'oiseau ———
  CLE.oiseau = () => '';
  V.oiseau = c => ({ t: 'La tour de l\'oiseau', s: 'Toi <b id="oMoi"></b><br>' + c.esc(c.L) + ' <b id="oLui"></b>', c: '<div id="perchoir" role="button" tabindex="0" aria-label="Faire voler l\'oiseau" style="position:relative;width:100%;aspect-ratio:360/470;border-radius:18px;overflow:hidden;background:#2b1a66;touch-action:none;user-select:none;-webkit-user-select:none"></div><p class="petit">Touche l\'écran : l\'oiseau s\'envole et se pose sur le cube. Le premier qui perd ses 3 cœurs a perdu.</p>' });
  X.oiseau = c => c.e.n ? 'Ta tour : ' + c.e.n[c.r] + ' cube' + (c.e.n[c.r] > 1 ? 's' : '') + '. Celle de ' + c.esc(c.L) + ' : ' + c.e.n[c.o] + '.' : '';

  // ——— La fusée ———
  CLE.fusee = () => '';
  V.fusee = c => ({ t: 'La fusée', s: 'Toi <b id="oMoi"></b><br>' + c.esc(c.L) + ' <b id="oLui"></b>', c: '<div id="espace" aria-label="Le ciel : fais bouger ta fusée" style="position:relative;width:100%;aspect-ratio:360/470;border-radius:18px;overflow:hidden;background:#1b1450;touch-action:none;user-select:none;-webkit-user-select:none"></div><p class="petit">Glisse ton doigt pour éviter les étoiles. La bulle bleue te protège une fois. Le premier qui perd ses 3 cœurs a perdu.</p>' });
  X.fusee = c => c.e.n ? 'Toi : ' + c.e.n[c.r] + ' km. ' + c.esc(c.L) + ' : ' + c.e.n[c.o] + ' km.' : '';

  // ——— La course de billes ———
  CLE.bille = () => '';
  V.bille = c => ({ t: c.fini ? 'Course terminée' : 'La course de billes', s: 'Toi : <b id="oMoi"></b><br>' + c.esc(c.L) + ' : <b id="oLui"></b>', c: '<div id="billes" style="width:100%;height:max(480px,min(66vh,700px));border-radius:18px;background:#ffd3de"></div><p class="petit"><b>Arrivée 10</b> · Looping, tremplin et canon 6 · Trampoline 5 · Entonnoir, ascenseur, tunnel, balançoire et aiguillage 4 · Spirale, xylophone et ventilateur 3 · Virage 2 · Accélérateur 1 (30 points de pièces au plus). <b>Rapidité</b> : 30 points au départ, 1 de moins toutes les 3 secondes.</p>' });
  X.bille = c => { const f = c.e.f; if (!f) return ''; const d = (q, n) => { const x = f[q]; return n + ' : ' + (x && x.t ? x.t + ' points (arrivée 10, pièces ' + x.p + ', rapidité ' + x.v + ')' : 'pas arrivé à temps, 0 point') + '.'; }; return d(c.r, 'Toi') + '<br>' + d(c.o, c.esc(c.L)); };
};
