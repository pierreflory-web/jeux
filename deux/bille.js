/* La course de billes à deux (Bille en tête).
   Les deux joueurs ont le même terrain vide : chacun construit son circuit sur son téléphone, et la première bille arrivée gagne.
   Le jeu lui-même est celui de ../bille/, ouvert avec ?duel=graine ; il envoie ici où en est le joueur. */
window.BilleDuo = (function () {
'use strict';
const M={};let G=null,raf=0;
const DIT=['construit','sa bille roule !','bille tombée, il faut réparer','arrivée !'],pieces=n=>n+' pièce'+(n>1?'s':'');
function ecrire(){if(!G)return;const a=document.getElementById('oMoi'),b=document.getElementById('oLui'),l=G.lui,t=v=>pieces(v.p)+' · '+(v.e===0?'en construction':DIT[v.e]);if(a)a.textContent=t(G.moi).replace('sa bille','ta bille');if(b)b.textContent=l?t(l):t({p:0,e:0})}
/* l'image du jeu reste accrochée à la page et suit sa zone : la déplacer dans la page la rechargerait */
function suivre(){if(!G)return;const z=G.zone&&G.zone.isConnected?G.zone.getBoundingClientRect():null,s=G.cadre.style;
  if(!z||G.fini||document.querySelector('.voile'))s.visibility='hidden';else{s.visibility='visible';s.left=z.left+'px';s.top=z.top+'px';s.width=z.width+'px';s.height=z.height+'px'}
  raf=requestAnimationFrame(suivre)}
function message(ev){if(!G||ev.source!==G.cadre.contentWindow||ev.origin!==location.origin||!ev.data||ev.data.bille!==1)return;const p=ev.data.p,e=ev.data.e;if(!Number.isInteger(p)||![0,1,2,3].includes(e))return;G.moi={p,e};if(e===3&&!G.gagne)G.gagne=Math.max(1,Math.round((G.heure()-G.t0)/1000));ecrire()}
/* o = { cle, r, graine, t0, heure(), vieMoi, vieLui } */
M.lancer=o=>{if(G&&G.cle===o.cle)return;M.arreter();const c=document.createElement('iframe');c.src='../bille/?duel='+o.graine;c.title='Ton circuit de billes';c.style.cssText='position:fixed;border:0;border-radius:18px;z-index:5;visibility:hidden;background:#ffd3de';
  G=Object.assign({cadre:c,zone:null,moi:{p:0,e:0},lui:null,gagne:0,fini:false},o);G.t0=o.t0||o.heure();document.body.appendChild(c);addEventListener('message',message);M.recevoir(o.vieLui);raf=requestAnimationFrame(suivre);ecrire()};
M.arreter=()=>{cancelAnimationFrame(raf);removeEventListener('message',message);if(G)G.cadre.remove();G=null};
M.brancher=z=>{if(G){G.zone=z||null;ecrire()}};
M.recevoir=v=>{if(!G||!v||v.k!==G.cle||!Number.isInteger(v.p)||![0,1,2,3].includes(v.e)||(G.lui&&v.n<=G.lui.n))return;G.lui=v;ecrire()};
M.vie=()=>G?{k:G.cle,n:Math.round(G.heure()),p:G.moi.p,e:G.moi.e}:null;
/* « perdu » veut dire ici que ma course est finie : ma bille est arrivée, j'ai gagné (voir JEUX.bille) */
M.perdu=()=>!!G&&!!G.gagne;
M.bilan=()=>G.r==='a'?{a:G.gagne,b:0}:{a:0,b:G.gagne};
M.stop=()=>{if(G)G.fini=true};
return M;
})();
