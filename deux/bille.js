/* La course de billes à deux (Bille en tête).
   Les deux joueurs ont le même terrain vide et construisent chacun leur circuit. On marque des points pour l'arrivée, les pièces
   traversées et la rapidité (barème dans JEUX.bille, jeux3.js). Dès qu'une bille est arrivée, l'autre joueur a encore 60 secondes.
   Le jeu lui-même est celui de ../bille/, ouvert avec ?duel=graine ; il envoie ici où en est le joueur. */
window.BilleDuo = (function () {
'use strict';
const M={};let G=null,raf=0;
const pts=n=>n+' point'+(n>1?'s':''),J=()=>window.Deux.JEUX.bille;
const passe=()=>Math.max(1,Math.round((G.heure()-G.t0)/1000)),note=r=>G.e&&G.e.f&&G.e.f[r],lautre=()=>G.r==='a'?'b':'a';
/* secondes qui restent à q une fois que l'autre est arrivé (null : pas de limite) */
const reste=q=>{const f=note(q==='a'?'b':'a');return f&&f.t&&!note(q)?J().SURSIS-(passe()-f.s):null};
function ecrire(){if(!G)return;const a=document.getElementById('oMoi'),b=document.getElementById('oLui'),o=lautre();
  const t=(q,v,moi)=>{const f=note(q),s=reste(q);if(f)return f.t?'arrivée, '+pts(f.t)+' !':'temps écoulé';if(moi&&G.gagne)return'arrivée !';const p='pièces '+Math.min(J().MAXI,v.q)+' + rapidité '+J().vite(passe());return s!=null?'plus que '+Math.max(0,s)+' s pour arriver !':v.e===1?p+' (bille lancée)':p};
  if(a)a.textContent=t(G.r,G.moi,true);if(b)b.textContent=t(o,G.lui||{q:0,e:0})}
/* l'image du jeu reste accrochée à la page et suit sa zone : la déplacer dans la page la rechargerait */
function suivre(){if(!G)return;const z=G.zone&&G.zone.isConnected?G.zone.getBoundingClientRect():null,s=G.cadre.style;
  if(!z||G.fini||document.querySelector('.voile'))s.visibility='hidden';else{s.visibility='visible';s.left=z.left+'px';s.top=z.top+'px';s.width=z.width+'px';s.height=z.height+'px'}
  if(!G.fini&&performance.now()-(G.ec||0)>400){G.ec=performance.now();ecrire()}
  raf=requestAnimationFrame(suivre)}
function message(ev){if(!G||ev.source!==G.cadre.contentWindow||ev.origin!==location.origin||!ev.data||ev.data.bille!==1)return;const p=ev.data.p,e=ev.data.e,q=ev.data.q;if(!Number.isInteger(p)||!Number.isInteger(q)||q<0||![0,1,2,3].includes(e))return;if(G.gagne)return;G.moi={p,q,e};if(e===3)G.gagne={s:passe(),p:q};ecrire()}
/* o = { cle, r, graine, t0, heure(), vieMoi, vieLui } */
M.lancer=o=>{if(G&&G.cle===o.cle){G.e=o.e;return}M.arreter();const c=document.createElement('iframe');c.src='../bille/?duel='+o.graine;c.title='Ton circuit de billes';c.style.cssText='position:fixed;border:0;border-radius:18px;z-index:5;visibility:hidden;background:#ffd3de';
  G=Object.assign({cadre:c,zone:null,moi:{p:0,q:0,e:0},lui:null,gagne:null,fini:false},o);G.t0=o.t0||o.heure();document.body.appendChild(c);addEventListener('message',message);M.recevoir(o.vieLui);raf=requestAnimationFrame(suivre);ecrire()};
M.arreter=()=>{cancelAnimationFrame(raf);removeEventListener('message',message);if(G)G.cadre.remove();G=null};
M.brancher=z=>{if(G){G.zone=z||null;ecrire()}};
M.recevoir=v=>{if(!G||!v||v.k!==G.cle||!Number.isInteger(v.q)||![0,1,2,3].includes(v.e)||(G.lui&&v.n<=G.lui.n))return;G.lui=v;ecrire()};
M.vie=()=>G?{k:G.cle,n:Math.round(G.heure()),q:G.moi.q,e:G.moi.e}:null;
/* « perdu » veut dire ici « j'ai quelque chose à annoncer » : mon arrivée, ou un temps écoulé (voir JEUX.bille) */
M.bilan=()=>{if(!G||G.fini)return null;const o=lautre();if(G.gagne&&!note(G.r))return G.gagne;const m=reste(G.r),l=reste(o);if(m!=null&&m<-1)return{trop:G.r};if(l!=null&&l<-6)return{trop:o};return null};
M.perdu=()=>!!M.bilan();
M.stop=()=>{if(G)G.fini=true};
return M;
})();
