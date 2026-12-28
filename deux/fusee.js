/* La fusée à deux.
   Chaque téléphone joue sa partie et montre à l'autre, plusieurs fois par seconde, sa fusée, ses cœurs et ses kilomètres.
   Les étoiles filantes viennent de la même graine : la 1re vague, la 2e, la 3e… sont les mêmes pour les deux joueurs. */
window.Fusee = (function () {
'use strict';
const N='#1d1930',W=360,H=470,FY=H-78,PAUSE=2,DEPART=900,PAS=1/120,VIT=640;
let G=null,raf=0,x=null;
const M={};
const km=n=>Math.floor(n)+'\u00a0km',coeurs=n=>'❤️'.repeat(n)+'🤍'.repeat(3-n);

/* La n-ième vague : une étoile, deux, en biais, une grosse comète, une pluie ou un mur avec un passage. */
const des=(graine,n)=>{const h=window.Deux.outils.hasard((graine+n*7919)%4294967296).h;h();h();return h};
/* la bulle passe à la vague 6, 15, 24… : sa colonne reste libre, pour qu'on puisse toujours l'attraper */
const vite0=n=>Math.min(290,140+n*2.3),bulleX=(graine,n)=>40+des(graine+5,n)()*(W-80);
M.vague=(graine,n)=>{const h=des(graine,n);
  const v=vite0(n),vite=()=>v*(.8+h()*.35),large=()=>22+h()*(W-44),l=[],t=n<4?0:h();let dt=Math.max(.4,1-n*.0125);
  const star=(X,Y,vx,vy)=>l.push({x:X,y:Y,vx,vy,r:13,s:'e'});
  if(n<4||t<.24)star(large(),-24,0,vite());
  else if(t<.46){const a=large();star(a,-24,0,v*.85);star((a+90+h()*150-22)%(W-44)+22,-24,0,v*.85)}
  else if(t<.64){const g=h()<.5,q=vite(),b=.25+h()*.35;star(g?-10-h()*40:W+10+h()*40,-24,(g?1:-1)*q*b,q);star(large(),-60,0,vite())}
  else if(t<.76)l.push({x:44+h()*(W-88),y:-46,vx:0,vy:v*.72,r:30,s:'c'});
  else if(t<.88||n<9){const a=large(),p=h()<.5?-1:1;for(let i=0;i<4;i++)star(((a+p*i*62)%W+W)%W,-24-i*58,0,v)}
  else{const g=62+h()*(W-124);for(let X=20;X<W;X+=40)if(Math.abs(X-g)>58)star(X,-24,0,v*.82);dt+=.45}
  if(n%9===6){dt=Math.max(dt,.8);return{l:[{x:bulleX(graine,n),y:-40,vx:0,vy:v*.8,r:18,s:'b'}],dt}}   // une bulle qui protège une fois, toute seule
  const k=n-(n%9)+6,d=n-k;if(d>=-2&&d<=2){const b=bulleX(graine,k);l.forEach(q=>{const e=q.r+52;q.vx=0;if(q.x<20)q.x=20;if(q.x>W-20)q.x=W-20;if(Math.abs(q.x-b)<e){const s=q.x<b?-1:1;q.x=b+s*e;if(q.x<14||q.x>W-14)q.x=b-s*e}})}
  return{l,dt}};

/* o = { cle, r, graine, t0, heure(), avaMoi, avaLui, vieMoi, vieLui } */
M.lancer=o=>{if(G&&G.cle===o.cle)return;M.arreter();
  const cv=document.createElement('canvas'),dpr=Math.min(2.5,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;cv.style.cssText='display:block;width:100%;height:100%';
  G=Object.assign({cv,x:cv.getContext('2d'),dpr,t:0,reste:0,phase:'attend',l:[],num:0,proch:0,vies:3,d:0,fx:W/2,fy:H+90,but:W/2,pen:0,bulle:false,mot:null,fum:[],lui:null,fini:false,av:performance.now(),dit:''},o);x=G.x;
  const v=o.vieMoi;if(v&&v.k===o.cle){G.vies=v.v;G.num=v.m;G.d=v.d;if(!G.vies)G.fini=true}   // page rechargée : on reprend
  M.recevoir(o.vieLui);ecrire();raf=requestAnimationFrame(boucle)};
M.arreter=()=>{cancelAnimationFrame(raf);G=null};
M.brancher=z=>{if(G&&z&&G.cv.parentNode!==z)z.replaceChildren(G.cv);if(G)ecrire()};
M.recevoir=v=>{if(!G||!v||v.k!==G.cle||v.d==null||(G.lui&&v.n<=G.lui.n))return;if(G.lui&&v.v<G.lui.v)G.luiAie=G.t;G.lui=v;ecrire()};
M.vie=()=>G?{k:G.cle,n:Math.round(G.heure()),v:G.vies,m:G.num,d:Math.round(G.d*10)/10,x:Math.round(G.fx),b:G.bulle?1:0}:null;
M.perdu=()=>!!G&&!G.vies;
M.bilan=()=>{const m=Math.floor(G.d),l=G.lui?Math.floor(G.lui.d):0;return G.r==='a'?{a:m,b:l}:{a:l,b:m}};
M.stop=()=>{if(G)G.fini=true};
function ecrire(){const a=document.getElementById('oMoi'),b=document.getElementById('oLui');if(a)a.textContent=coeurs(G.vies)+' '+km(G.d);if(b)b.textContent=G.lui?coeurs(G.lui.v)+' '+km(G.lui.d):coeurs(3)+' '+km(0)}
const dire=(t,c)=>{G.mot={t,c,a:0}};
const boum=(X,Y,n,c)=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,v=30+Math.random()*130;G.fum.push({x:X,y:Y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,a:0,r:4+Math.random()*8,c})}};

function touche(){boum(G.fx,FY,22,['#ffd23f','#ff9430','#cfc8e8'][Math.floor(Math.random()*3)]);G.vies--;dire(G.vies?'Aïe !':'Boum !','#ff8fa3');G.phase='rate';G.att=PAUSE;G.fin=.9;G.l=[];G.fy=H+90;ecrire()}
function avance(d){
  G.t+=d;G.fum.forEach(p=>{p.a+=d;p.x+=p.vx*d;p.y+=p.vy*d});G.fum=G.fum.filter(p=>p.a<.8);if(G.mot&&(G.mot.a+=d)>1.1)G.mot=null;
  const av=G.fx,ec=G.but-G.fx,m=VIT*d;if(G.touches)G.but=Math.max(20,Math.min(W-20,G.fx+G.touches*m*3));G.fx+=Math.max(-m,Math.min(m,ec*Math.min(1,d*16)));G.pen+=(((G.fx-av)/d/VIT)*.5-G.pen)*Math.min(1,d*12);
  if(G.phase==='rate'||G.phase==='arrive'){G.att-=d;if(!G.vies){if((G.fin-=d)<=0)G.fini=true;return}
    if(G.att<PAUSE-.7){if(G.dit!=='Prêt ?'){G.dit='Prêt ?'}G.fy+=(FY-G.fy)*(1-Math.exp(-d*5))}
    if(G.att<=0){G.phase='joue';G.fy=FY;G.proch=.1;G.dit=G.num<3?'Glisse ton doigt pour bouger !':''}return}
  if(G.phase!=='joue')return;
  const km0=Math.floor(G.d);G.d+=d*(1+G.num*.012)*2;if(Math.floor(G.d)!==km0)ecrire();
  if((G.proch-=d)<=0){const v=M.vague(G.graine,G.num++);G.l.push(...v.l.map(q=>Object.assign({t:Math.random()*6},q)));G.proch=v.dt;if(G.num===4)G.dit='';if(v.l.length>5)dire('Trouve le passage !','#ffd27a')}
  for(const q of G.l){q.x+=q.vx*d;q.y+=q.vy*d;
    // la fusée : un rond pour le nez, un pour le corps
    const h=Math.min(Math.hypot(q.x-G.fx,q.y-(FY-16))-9,Math.hypot(q.x-G.fx,q.y-(FY+8))-13);
    if(h<q.r*(q.s==='b'?1.3:.82)){q.y=H+999;if(q.s==='b'){G.bulle=true;dire('Protégé !','#9fe8ff')}else if(G.bulle){G.bulle=false;boum(G.fx,FY,12,'#9fe8ff');dire('Ouf !','#9fe8ff')}else return touche()}}
  G.l=G.l.filter(q=>q.y<H+60);
}

// ——— dessin ———
const FOND=Array.from({length:70},(_,i)=>[(i*137.5)%W,(i*91.7)%(H+40),.6+(i%4)*.45,.25+(i%4)*.35]);
function rr(a,b,w,h,r,f,s,l){x.beginPath();x.roundRect(a,b,w,h,r);if(f){x.fillStyle=f;x.fill()}if(s){x.strokeStyle=s;x.lineWidth=l||3;x.stroke()}}
const rond=(a,b,r,f,s,l)=>{x.beginPath();x.arc(a,b,r,0,7);if(f){x.fillStyle=f;x.fill()}if(s){x.strokeStyle=s;x.lineWidth=l;x.stroke()}};
function planetes(){const y=t=>((G.d*t.v+t.d)%(H+400))-150;
  let a={v:7,d:190},b={v:4.5,d:560};x.globalAlpha=.8;let Y=y(a);rond(58,Y,34,'#e58a5e');rond(47,Y-9,7,'#d06f47');rond(70,Y+10,9,'#d06f47');rond(64,Y-17,4,'#d06f47');
  Y=y(b);x.save();x.translate(296,Y);x.rotate(-.35);rond(0,0,26,'#9b7be8');x.fillStyle='#b79cf2';x.fillRect(-25,-7,50,5);x.strokeStyle='#ffd9a0';x.lineWidth=5;x.beginPath();x.ellipse(0,2,44,11,0,-.35,3.5);x.stroke();x.restore();x.globalAlpha=1}
function etoile(q){const a=Math.atan2(q.vy,q.vx),L=q.s==='c'?120:58+q.vy*.06;x.save();x.translate(q.x,q.y);x.save();x.rotate(a);const g=x.createLinearGradient(0,0,-L,0);g.addColorStop(0,q.s==='c'?'#8fe0ffcc':'#ffe14dcc');g.addColorStop(.5,q.s==='c'?'#4f8cff66':'#ff8fcf66');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.beginPath();x.moveTo(0,-q.r*.8);x.lineTo(-L,0);x.lineTo(0,q.r*.8);x.closePath();x.fill();x.restore();
  if(q.s==='c'){rond(0,0,q.r-2,'#6fc4ff',N,2.6);rond(-9,-10,5,'#4a9fe0');rond(12,8,6,'#4a9fe0');rond(-12,11,3.5,'#4a9fe0');rond(-7,0,3,N);rond(8,0,3,N);x.strokeStyle=N;x.lineWidth=2.4;x.beginPath();x.arc(.5,9,4,3.5,5.9);x.stroke()}
  else{x.rotate(Math.sin(G.t*4+q.t)*.3);x.beginPath();for(let i=0;i<10;i++){const r=i%2?q.r*.62:q.r*1.28,b=-Math.PI/2+i*Math.PI/5;x[i?'lineTo':'moveTo'](r*Math.cos(b),r*Math.sin(b))}x.closePath();x.fillStyle='#ffe14d';x.strokeStyle=N;x.lineWidth=2.4;x.lineJoin='round';x.fill();x.stroke();rond(-4,0,1.8,N);rond(4,0,1.8,N)}
  x.restore()}
function bulleD(X,Y,r){rond(X,Y,r,'#9fe8ff33','#9fe8ff',2.5);x.strokeStyle='#ffffffcc';x.lineWidth=2.5;x.beginPath();x.arc(X,Y,r-6,3.6,4.5);x.stroke()}
function fusee(X,Y,k,ava,pen,feu){x.save();x.translate(X,Y);x.rotate(pen);x.scale(k,k);x.lineJoin='round';
  if(feu){const f=20+Math.sin(G.t*40)*5;x.fillStyle='#ff8a1f';x.beginPath();x.moveTo(-9,24);x.quadraticCurveTo(-8,24+f*.7,0,26+f);x.quadraticCurveTo(8,24+f*.7,9,24);x.fill();x.fillStyle='#ffe14d';x.beginPath();x.moveTo(-5,24);x.quadraticCurveTo(-4,24+f*.4,0,25+f*.6);x.quadraticCurveTo(4,24+f*.4,5,24);x.fill()}
  x.strokeStyle=N;x.lineWidth=2.6;x.fillStyle='#e23a4e';x.beginPath();x.moveTo(-13,4);x.quadraticCurveTo(-25,12,-23,28);x.lineTo(-11,21);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(13,4);x.quadraticCurveTo(25,12,23,28);x.lineTo(11,21);x.closePath();x.fill();x.stroke();
  x.fillStyle='#fff';x.beginPath();x.moveTo(0,-38);x.bezierCurveTo(17,-24,18,6,11,24);x.lineTo(-11,24);x.bezierCurveTo(-18,6,-17,-24,0,-38);x.fill();x.stroke();
  x.fillStyle='#e23a4e';x.beginPath();x.moveTo(0,-38);x.quadraticCurveTo(9,-31,12.6,-19);x.lineTo(-12.6,-19);x.quadraticCurveTo(-9,-31,0,-38);x.fill();x.stroke();
  rond(0,-3,10.5,'#bfe6ff',N,2.4);x.font='14px serif';x.textAlign='center';x.fillStyle='#000';x.fillText(ava,0,2);rr(-7,14,14,5,2,'#c9c3dd');x.restore()}
function dessine(){x.setTransform(G.dpr,0,0,G.dpr,0,0);const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0d0a2e');g.addColorStop(1,'#3a2a86');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle='#fff';FOND.forEach(([a,b,r,v])=>{const y=(b+(G.d*30+G.t*14)*v)%(H+40)-20;x.globalAlpha=.3+v*.5;x.beginPath();x.arc(a,y,r,0,7);x.fill()});x.globalAlpha=1;planetes();petite();
  G.l.forEach(q=>{if(q.s==='b')bulleD(q.x,q.y,q.r);else etoile(q)});
  if(G.vies&&G.fy<H+80){fusee(G.fx,G.fy,1,G.avaMoi,G.pen,true);if(G.bulle)bulleD(G.fx,G.fy-3,40)}
  G.fum.forEach(p=>{x.globalAlpha=1-p.a/.8;rond(p.x,p.y,p.r*(1+p.a),p.c)});x.globalAlpha=1;
  if(G.mot){const m=G.mot;x.globalAlpha=Math.min(1,(1.1-m.a)*3);x.font='bold 26px Georgia,serif';x.textAlign='center';x.lineJoin='round';x.lineWidth=6;x.strokeStyle=N;x.strokeText(m.t,W/2-20,190-m.a*18);x.fillStyle=m.c;x.fillText(m.t,W/2-20,190-m.a*18);x.globalAlpha=1}
  const t=G.fini&&!G.vies?'Tu as perdu tes 3 cœurs':G.phase==='attend'?'Prêt ?':G.vies?G.dit:'';if(t){x.font='bold 19px Georgia,serif';x.textAlign='center';const w=x.measureText(t).width+34;rr(W/2-w/2,250,w,38,16,'#2a1450e8','#ffd27a',1.5);x.fillStyle='#fff7e8';x.fillText(t,W/2,276)}
}
/* en haut à droite : la fusée de l'autre, en petit */
function petite(){const l=G.lui,aie=G.luiAie!=null&&G.t-G.luiAie<.9;x.save();rr(W-84,10,74,74,12,aie?'#8a1f3ce8':'#2a1450d8','#8f7fd0',1.5);x.beginPath();x.roundRect(W-84,10,74,74,12);x.clip();G.lx=G.lx==null?W/2:G.lx+((l?l.x:W/2)-G.lx)*.18;const X=W-84+14+G.lx/W*46;fusee(X,52,.62,G.avaLui,0,true);if(l&&l.b)bulleD(X,50,25);x.restore()}
function boucle(t){if(!G)return;const d=Math.min(.05,(t-G.av)/1000||0);G.av=t;
  if(!G.fini&&!M.fige){if(G.phase==='attend'){if(G.heure()>=G.t0+DEPART){G.phase='arrive';G.att=PAUSE}}else{G.reste+=d;while(G.reste>=PAS&&!G.fini){G.reste-=PAS;avance(PAS)}}}
  dessine();raf=requestAnimationFrame(boucle)}
let doigt=null;const ici=e=>{const q=G.cv.getBoundingClientRect();G.but=Math.max(20,Math.min(W-20,(e.clientX-q.left)*W/q.width))};
addEventListener('pointerdown',e=>{if(G&&!G.fini&&e.target.closest&&e.target.closest('#espace')){e.preventDefault();doigt=e.pointerId;ici(e)}});
addEventListener('pointermove',e=>{if(G&&!G.fini&&e.pointerId===doigt)ici(e)});
['pointerup','pointercancel'].forEach(k=>addEventListener(k,e=>{if(e.pointerId===doigt)doigt=null}));
const fl={ArrowLeft:-1,ArrowRight:1};addEventListener('keydown',e=>{if(G&&!G.fini&&fl[e.key]){e.preventDefault();G.touches=fl[e.key]}});addEventListener('keyup',e=>{if(G&&fl[e.key]===G.touches){G.touches=0;G.but=G.fx}});
M.test={etat:()=>G,avance,PAS,W,FY,VIT};
return M;
})();
