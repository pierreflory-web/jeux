/* Le rayon Santé : ce que partagent Mes dents, Je bouge et Mon humeur.
   Avec en ligne:true, le suivi part dans la même colonne que Mon monde d'eau (players.eau), dans un document à part. */
const $ = i => document.getElementById(i), pad = n => String(n).padStart(2, "0");
const jour = (d = new Date()) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const ilya = n => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
const joueur = (() => { try { const m = JSON.parse(localStorage.getItem("mesjeux_session")); return m && m.id ? m.id + ":" : ""; } catch { return ""; } })();
const lis = (k, d) => { try { return JSON.parse(localStorage.getItem(joueur + k)) ?? d; } catch { return d; } };
const garde = (k, v) => { try { localStorage.setItem(joueur + k, JSON.stringify(v)); return true; } catch { return false; } };

// des points pour Mes Jeux : n points, au plus « max » fois par jour pour la même chose
// qui : un autre joueur du lanceur { id, pseudo }, qui a tapé son code
function points(app, cle, n, texte, max = 1, qui = null) {
  if ((!joueur && !qui) || !self.MesJeux) return;
  const k = "sante-points", p = lis(k, {}), d = jour(), c = p.d === d ? p : { d }, i = app + "-" + cle + (qui ? "-" + qui.id : "");
  if ((c[i] || 0) >= max) return; c[i] = (c[i] || 0) + 1; garde(k, c);
  file3 = file3.then(() => MesJeux.award(app, [[n, texte]], qui ? { pour: qui } : {})).catch(() => {}).then(() => { const t = $("mesjeux-toast"); setTimeout(() => t && t.remove(), 4000); return new Promise(r => setTimeout(r, 1800)); });
}
let file3 = Promise.resolve();

// les joueurs du lanceur, et leur code (la même vérification que dans Mes Jeux)
const BASE = "https://xmuohrglecqtpoyzssfj.supabase.co/rest/v1/players", CLE3 = "sb_publishable_Y9EMQFz64Vt0n1GAs9wv1A_ciDRgNVz";
async function base(suite, options = {}) {
  const r = await fetch(BASE + suite, { cache: "no-store", ...options, headers: { apikey: CLE3, Authorization: "Bearer " + CLE3, "Content-Type": "application/json" } });
  if (!r.ok) throw new Error("supabase " + r.status); return r.status === 204 ? null : r.json();
}
const lesJoueurs = async () => (await base("?select=id,pseudo,avatar&order=last_day.desc,pseudo.asc")).filter(p => p.id + ":" !== joueur);
async function bonCode(id, code) {
  const p = (await base("?select=pseudo,pin_hash&id=eq." + encodeURIComponent(id)))[0]; if (!p) return false;
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("pin:" + p.pseudo.toLowerCase() + ":" + code));
  return p.pin_hash === [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, "0")).join("");
}
// une étoile de sport de plus, chez un autre joueur : elle compte aussi dans sa fleur
function etoilePour(id) {
  file3 = file3.then(async () => {
    const ou = "?id=eq." + encodeURIComponent(id), l = await base(ou + "&select=eau"); if (!l[0]) return;
    const eau = l[0].eau || {}, docs = eau.docs || {}, d = { ...((docs.bouge || {}).days || {}) }; d[jour()] = (d[jour()] || 0) + 1;
    await base(ou, { method: "PATCH", body: JSON.stringify({ eau: { ...eau, docs: { ...docs, bouge: { days: d } } } }) });
  }).catch(() => {});
}

// ouverte depuis Ma journée santé : le retour ramène à la fleur, pas au lanceur
const deFleur = new URLSearchParams(location.search).get("de") === "fleur";
if (deFleur) { const a = document.querySelector(".tete a"); if (a) { a.href = "../journee/"; a.textContent = "← Ma fleur"; } }

// un suivi = { days: { "2027-01-02": valeur } } ; « plus » réunit la valeur d'ici et celle d'un autre appareil
function suivi(nom, { enLigne, plus, change }) {
  const s = { days: lis("sante-" + nom, {}) }; let doc = null, lu = false, occupe = false;
  const sale = lis("sante-" + nom + "-sale", {}); // jours changés ici et pas encore envoyés
  const etat = t => { if ($("etat")) $("etat").textContent = t; };
  const range = () => garde("sante-" + nom, s.days) & garde("sante-" + nom + "-sale", sale);
  async function envoie() {
    if (!doc || !lu || occupe || !Object.keys(sale).length) return; occupe = true;
    const pris = { ...sale };
    try { await doc.set({ days: s.days }); for (const j in pris) if (sale[j] === pris[j]) delete sale[j]; range(); etat("Enregistré avec ton joueur."); }
    catch { etat("Pas encore envoyé. C'est gardé sur cet appareil, nouvel essai dans une minute."); }
    occupe = false;
  }
  s.mets = (j, v) => { if (v) s.days[j] = v; else delete s.days[j]; const vieux = jour(ilya(400)); for (const k in s.days) if (k < vieux) delete s.days[k]; if (enLigne) sale[j] = Date.now(); range(); change(); envoie(); };
  if (enLigne) (async () => {
    try {
      const db = self.claude && await claude.use("db"); if (!db) throw 0;
      doc = db.collection("x").doc(nom);
      doc.onSnapshot(q => {
        const v = (q.exists && q.data().days) || {}, n = { ...v };
        for (const j in sale) { const t = s.days[j]; if (t && lu) n[j] = t; else if (t) n[j] = v[j] ? plus(v[j], t) : t; else delete n[j]; }
        if (!lu && !q.exists) for (const j in s.days) { n[j] = s.days[j]; sale[j] = sale[j] || 1; }
        s.days = n; lu = true; range(); change(); etat("Enregistré avec ton joueur."); envoie();
      });
      setInterval(envoie, 60000);
    } catch { etat(joueur ? "Pas encore relié au lanceur : gardé sur cet appareil." : "Choisis ton joueur dans Mes Jeux pour tout enregistrer."); }
  })();
  return s;
}

// un réglage (décor, cartes…) gardé ici et avec le joueur ; le dernier changé gagne
function reglage(nom, depart, change) {
  const k = "sante-r-" + nom, o = { v: { ...depart, ...lis(k, {}) } }; let doc = null, sale = lis(k + "-sale", 0);
  const envoie = async () => { if (!doc || !sale) return; const t = sale; try { await doc.set(o.v); if (sale === t) { sale = 0; garde(k + "-sale", 0); } } catch {} };
  o.mets = v => { o.v = { ...o.v, ...v }; sale = Date.now(); garde(k, o.v); garde(k + "-sale", sale); change(); envoie(); };
  (async () => { try { const db = self.claude && await claude.use("db"); if (!db) return; const d = db.collection("x").doc(nom); d.onSnapshot(q => { doc = d; if (sale) return envoie(); if (q.exists && JSON.stringify(q.data()) !== JSON.stringify(o.v)) { o.v = { ...depart, ...q.data() }; garde(k, o.v); change(); } }); setInterval(envoie, 60000); } catch {} })();
  return o;
}

// le mois : rond(valeur) donne { dedans, style, dit } pour un jour noté
function calendrier(s, rond) {
  let dec = 0, avant = "";
  const fait = () => {
    const n = new Date(), a = n.getFullYear(), m = n.getMonth() - dec, p = new Date(a, m, 1), auj = jour();
    let h = ["L", "M", "M", "J", "V", "S", "D"].map(j => `<b aria-hidden="true">${j}</b>`).join("") + "<span></span>".repeat((p.getDay() + 6) % 7);
    for (let j = 1, f = new Date(a, m + 1, 0).getDate(); j <= f; j++) {
      const t = new Date(a, m, j), d = jour(t), c = d === auj ? "auj" : "";
      if (s().days[d]) { const r = rond(s().days[d], j), dit = t.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) + " : " + r.dit; h += `<button class="${c}" style="${r.style || ""}" data-dit="${dit}" aria-label="${dit}">${r.dedans ?? j}</button>`; }
      else h += `<i class="${c} ${d > auj ? "pas" : ""}">${j}</i>`;
    }
    if (h === avant) return; avant = h; $("mois").innerHTML = h; $("dit").textContent = "";
    const t = p.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }); $("mnom").textContent = t[0].toUpperCase() + t.slice(1);
    $("mavant").disabled = dec > 11; $("mapres").disabled = !dec;
  };
  $("mavant").onclick = () => { dec++; fait(); }; $("mapres").onclick = () => { dec--; fait(); };
  $("mois").onclick = e => { const b = e.target.closest("button"); if (b) { const t = b.dataset.dit; $("dit").textContent = t[0].toUpperCase() + t.slice(1); } };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) fait(); });
  return fait;
}
