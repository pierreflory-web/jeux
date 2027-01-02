/* Le rayon Santé : ce que partagent Mes dents, Je bouge et Mon humeur.
   Avec en ligne:true, le suivi part dans la même colonne que Mon monde d'eau (players.eau), dans un document à part. */
const $ = i => document.getElementById(i), pad = n => String(n).padStart(2, "0");
const jour = (d = new Date()) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const ilya = n => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
const joueur = (() => { try { const m = JSON.parse(localStorage.getItem("mesjeux_session")); return m && m.id ? m.id + ":" : ""; } catch { return ""; } })();
const lis = (k, d) => { try { return JSON.parse(localStorage.getItem(joueur + k)) ?? d; } catch { return d; } };
const garde = (k, v) => { try { localStorage.setItem(joueur + k, JSON.stringify(v)); return true; } catch { return false; } };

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

// la tête du capybara, de face, autour de (0,0), large de 150
const capy = bouche => `<path d="M-60-48a17 17 0 1 1 26-18zM60-48a17 17 0 1 0-26-18z" fill="#8a5a36"/><path d="M-50-52a8 8 0 1 1 10-9zM50-52a8 8 0 1 0-10-9z" fill="#5f3c22"/>
<path d="M0-74Q56-74 62-28Q80 26 62 56Q44 82 0 82Q-44 82-62 56Q-80 26-62-28Q-56-74 0-74z" fill="#bd8753"/><path d="M0-74Q56-74 62-28Q80 26 62 56Q44 82 0 82Q62 40 30-66Q16-74 0-74z" fill="#a87343" opacity=".55"/>
<ellipse cy="30" rx="55" ry="44" fill="#dcb084"/><path d="M-27 2Q-24-13 0-13T27 2Q24 17 0 17T-27 2z" fill="#6b4529"/><ellipse cx="-12" cy="3" rx="4.500" ry="6" fill="#3c2414"/><ellipse cx="12" cy="3" rx="4.500" ry="6" fill="#3c2414"/>
<g class="yeux"><circle cx="-39" cy="-26" r="8.500" fill="#2c1a10"/><circle cx="39" cy="-26" r="8.500" fill="#2c1a10"/><circle cx="-36" cy="-29" r="3" fill="#fff"/><circle cx="42" cy="-29" r="3" fill="#fff"/></g>
<ellipse cx="-57" cy="6" rx="9" ry="6" fill="#ff9d8a" opacity=".7"/><ellipse cx="57" cy="6" rx="9" ry="6" fill="#ff9d8a" opacity=".7"/>${bouche}`;
const mandarine = '<circle cy="-88" r="19" fill="#ff9a2e"/><path d="M8-104a19 19 0 0 1-6 35Q16-84 8-104z" fill="#e87d12" opacity=".6"/><path d="M0-105q10-12 22-6q-8 12-22 6z" fill="#3fa35f"/>';
