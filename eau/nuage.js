/* Mon monde d'eau : enregistre avec le joueur du lanceur (colonne players.eau, voir ../eau.sql).
   Les pages des mondes parlent à claude.use("db") ; ici, on leur donne la même chose au-dessus de Supabase.
   Les réponses aux questions du jour (documents « j-… ») restent sur l'appareil, elles ne partent jamais en ligne. */
(() => {
  const URL_SB = "https://xmuohrglecqtpoyzssfj.supabase.co/rest/v1/players", CLE = "sb_publishable_Y9EMQFz64Vt0n1GAs9wv1A_ciDRgNVz";
  const H = { apikey: CLE, Authorization: "Bearer " + CLE, "Content-Type": "application/json" };
  let moi = null;
  try { moi = JSON.parse(localStorage.getItem("mesjeux_session")); } catch {}
  const id = moi && moi.id ? String(moi.id) : "";
  self.JOUEUR = id ? id + ":" : ""; // chaque joueur a ses propres données sur un appareil partagé
  const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(self.JOUEUR + k)) ?? d; } catch { return d; } };
  const garder = (k, v) => { try { localStorage.setItem(self.JOUEUR + k, JSON.stringify(v)); } catch {} };
  const reste = i => i.startsWith("j-"), moisDe = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const ou = URL_SB + "?id=eq." + encodeURIComponent(id);
  let docs = {}, abonnes = [], file = [], envoi = null;
  const locaux = lire("boire-rep", {});
  async function charger() {
    const r = await fetch(ou + "&select=eau", { headers: H, cache: "no-store" });
    if (!r.ok) throw Object.assign(new Error("supabase " + r.status), { refus: true });
    const l = await r.json();
    if (!l.length) throw Object.assign(new Error("joueur"), { refus: true });
    return (l[0].eau && l[0].eau.docs) || {};
  }
  const tout = () => ({ ...docs, ...locaux });
  const prevenir = () => abonnes.forEach(f => f());
  async function vider() {
    await new Promise(r => setTimeout(r, 60));
    while (file.length) {
      const lot = file; file = [];
      try {
        const d = await charger(); // on repart toujours du plus récent : un autre appareil a pu écrire
        for (const o of lot) if (o.v) d[o.i] = o.v; else delete d[o.i];
        const vieux = moisDe(70); for (const i of Object.keys(d)) if (d[i].day && d[i].day < vieux) delete d[i];
        const r = await fetch(ou, { method: "PATCH", headers: H, body: JSON.stringify({ eau: { docs: d } }) });
        if (!r.ok) throw new Error("supabase " + r.status);
        docs = d; garder("boire-copie", docs); lot.forEach(o => o.ok());
      } catch (e) { lot.forEach(o => o.non(e)); }
    }
    envoi = null; prevenir();
  }
  function ecrire(i, v) {
    if (reste(i)) { if (v) locaux[i] = v; else delete locaux[i]; const vieux = moisDe(70); for (const k of Object.keys(locaux)) if (locaux[k].day < vieux) delete locaux[k]; garder("boire-rep", locaux); return Promise.resolve(); }
    return new Promise((ok, non) => { file.push({ i, v, ok, non }); envoi = envoi || vider(); });
  }
  const suivre = f => { abonnes.push(f); setTimeout(f); };
  const col = {
    where: (c, op, min) => ({ onSnapshot: cb => suivre(() => { const t = tout(); cb({ docs: Object.keys(t).filter(i => t[i] && t[i][c] >= min).map(i => ({ id: i, data: () => t[i] })) }); }) }),
    doc: i => ({ set: v => ecrire(i, JSON.parse(JSON.stringify(v))), delete: () => ecrire(i, null), onSnapshot: cb => suivre(() => cb({ exists: !!docs[i], data: () => docs[i], metadata: { fromCache: false } })) })
  };
  const pret = (async () => {
    if (!id) return false;
    try { docs = await charger(); garder("boire-copie", docs); return true; }
    catch (e) { if (e.refus) return false; docs = lire("boire-copie", {}); return true; } // sans réseau : la dernière copie
  })();
  document.addEventListener("visibilitychange", async () => {
    if (document.visibilityState !== "visible" || !(await pret) || envoi) return;
    try { const d = await charger(); if (!envoi) { docs = d; garder("boire-copie", docs); prevenir(); } } catch {}
  });
  self.claude = { use: async n => (await pret) ? (n === "db" ? { collection: () => col } : n === "user" ? { id: async () => id } : null) : null };
})();
