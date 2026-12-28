/* La tour de l'oiseau à deux.
   Chaque téléphone joue sa partie et montre à l'autre, plusieurs fois par seconde, sa tour et ses cœurs.
   Les cubes viennent de la même graine : le 1er, le 2e, le 3e… sont les mêmes pour les deux joueurs. */
window.Oiseau = (function () {
'use strict';
const N='#1d1930',W=360,H=470,S=28,LG=122,SAUT=104,VOL=.62,PAUSE=2,DEPART=900;
const COUL=['#ff6b7f','#ffb03b','#ffe14d','#5fd38a','#4fb4ff','#b58bff','#ff8fcf'];
let G=null,raf=0,x=null;
const M={};
const mot=n=>n+'\u00a0cube'+(n>1?'s':''),coeurs=n=>'❤️'.repeat(n)+'🤍'.repeat(3-n);
const dessus=()=>G.tour.length*S,sommet=()=>G.tour.length?G.tour[G.tour.length-1].x:0;
// deux cubes empilés (pile) : l'oiseau saute plus haut et plus longtemps
const ep=q=>q.pile?2*S:S,saut=q=>q.pile?134:SAUT,
  vol=q=>q.pile?Math.max(.72,115/q.v):Math.max(VOL,100/q.v);   // un cube lent laisse un vol un peu plus long, sinon c'est impossible

/* Le n-ième passage : un cube, ou deux qui se suivent, lents ou rapides. Plus n est grand, plus ça change. */
M.passage=(graine,n)=>{const h=window.Deux.outils.hasard((graine+n*7919)%4294967296).h;h();h();
  const lo=Math.max(135,165-n*2.2),hi=Math.min(280,185+n*4.5),un=()=>({v:Math.round(lo+h()*(hi-lo)),d:h()<.5?-1:1}),l=[un()],p=h(),b=un(),att=.25+h()*.5,genre=h(),k=Math.min(.55,.24+n*.012);
  if(n>=5&&p<k){if(genre<.5){l[0].pile=1;l[0].v=Math.max(160,Math.min(240,l[0].v))}
    else{const t=Math.max(1,255/l[0].v);if(b.d===l[0].d&&b.v*(t+1.05)<l[0].v*t+LG+25)b.d=-b.d;l.push(b)}}   // jamais deux cubes au même endroit
  return{l,att}};

/* o = { cle, r, graine, t0, heure(), avaLui, vieMoi, vieLui } */
M.lancer=o=>{if(G&&G.cle===o.cle)return;M.arreter();
  const cv=document.createElement('canvas'),dpr=Math.min(2.5,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;cv.style.cssText='display:block;width:100%;height:100%';
  G=Object.assign({cv,x:cv.getContext('2d'),dpr,t:0,phase:'attend',tour:[],cube:null,suite:null,num:0,chute:[],vies:3,cam:0,camx:0,ois:{x:-900,y:0,vx:0,mode:'loin',cote:-1},bulle:null,plumes:[],lui:null,fini:false,av:performance.now(),dit:''},o);x=G.x;
  const v=o.vieMoi;if(v&&v.k===o.cle){G.vies=v.v;G.num=v.m;G.tour=v.t.map((a,i)=>({x:a,c:COUL[i%7],e:1}));if(!G.vies)G.fini=true}   // page rechargée : on reprend
  M.recevoir(o.vieLui);ecrire();raf=requestAnimationFrame(boucle)};
M.arreter=()=>{cancelAnimationFrame(raf);G=null};
M.brancher=z=>{if(G&&z&&G.cv.parentNode!==z)z.appendChild(G.cv);if(G)ecrire()};
M.recevoir=v=>{if(!G||!v||v.k!==G.cle||!v.t||(G.lui&&v.n<=G.lui.n))return;if(G.lui&&v.v<G.lui.v)G.luiAie=G.t;G.lui=v;ecrire()};
M.vie=()=>G?{k:G.cle,n:Math.round(G.heure()),v:G.vies,m:G.num,t:G.tour.map(q=>Math.round(q.x))}:null;
M.perdu=()=>!!G&&!G.vies;
M.bilan=()=>{const m=G.tour.length,l=G.lui?G.lui.t.length:0;return G.r==='a'?{a:m,b:l}:{a:l,b:m}};
M.stop=()=>{if(G)G.fini=true};
function ecrire(){const a=document.getElementById('oMoi'),b=document.getElementById('oLui');if(a)a.textContent=coeurs(G.vies)+' '+mot(G.tour.length);if(b)b.textContent=G.lui?coeurs(G.lui.v)+' '+mot(G.lui.t.length):coeurs(3)+' '+mot(0)}

function passe(){const n=G.num++,p=M.passage(G.graine,n),fait=(q,rang,t)=>({x:sommet()-q.d*q.v*t,h:dessus()+rang*S,d:q.d,v:q.v,pile:q.pile,c:COUL[(G.tour.length+rang)%7],c2:COUL[(G.tour.length+rang+1)%7]});
  const t=Math.max(1,255/p.l[0].v);G.cube=fait(p.l[0],0,t);G.suite=null;G.attente=p.att;
  if(p.l[1]){G.suite=fait(p.l[1],1,t+1.05);bulle('Deux !','#ffb03b')}
  if(G.cube.pile)bulle('Empilés !','#ffb03b');
  G.phase='passe';G.ois.mode='pose';G.ois.y=dessus();G.ois.x=sommet();G.dit=n<3?'Touche pour voler !':''}
function bulle(t,c){G.bulle={t,c,a:0,h:dessus()+40}}
function perd(t){G.vies--;bulle(t,'#ff8fa3');G.phase='rate';G.att=PAUSE;G.dit='';if(!G.vies)G.fin=.9;ecrire()}
function touche(){if(!G||G.fini||G.phase!=='passe'||G.ois.mode!=='pose')return;G.ois.mode='vole';G.air=0;G.ois.cote=-G.cube.d;G.dit=''}
function pose(e){const p=Math.abs(e)<10?2:Math.abs(e)<30?1:0,q=G.cube;const xx=p===2?sommet():q.x;G.tour.push({x:xx,c:q.c,e:0});if(q.pile)G.tour.push({x:xx,c:q.c2,e:0});G.cube=null;G.ois.mode='pose';G.ois.y=dessus();G.serie=p===2?(G.serie||0)+1:0;ecrire();
  bulle(p===2?(G.serie>1?'Parfait × '+G.serie+' !':'Parfait !'):p?'Bien !':'Ouf !',p===2?'#ffe14d':'#c9f7d6');
  if(G.suite){G.cube=G.suite;G.suite=null}else{G.phase='souffle';G.att=G.attente}}
function tombe(q,vx,vh){G.chute.push({...q,vx,vh,r:0});if(q.pile)G.chute.push({...q,h:q.h+S,c:q.c2,vx:vx*1.3,vh:vh+50,r:0})}
function jette(){if(G.suite){G.chute.push({...G.suite,vx:-G.suite.d*60,vh:40,r:0});G.suite=null}}
function avance(d){
  G.t+=d;const o=G.ois,g=620;
  if(G.phase==='passe'){const q=G.cube;q.x+=q.d*q.v*d;if(G.suite)G.suite.x+=G.suite.d*G.suite.v*d;const e=q.x-sommet();
    if(o.mode==='vole'){G.air+=d;const t=G.air/vol(q);o.y=dessus()+4*saut(q)*t*(1-t);
      if(t>.5&&o.y<=dessus()+ep(q)&&Math.abs(e)<LG/2+5)pose(e);else if(t>=1){o.y=dessus();o.mode='pose'}}
    if(G.phase==='passe'&&G.cube===q){
      if(Math.abs(e)<LG/2+11&&o.y<dessus()+ep(q)-7){ // le cube pousse l'oiseau
        for(let i=0;i<9;i++)G.plumes.push({x:o.x,h:o.y+20,vx:(Math.random()-.5)*190,vh:90+Math.random()*120,a:0});
        tombe(q,-q.d*90,60);jette();G.cube=null;o.mode='assomme';o.vx=q.d*150;G.vh=230;perd(o.y>dessus()+1?'Trop tôt !':'Aïe !')}
      else if(e*q.d>LG/2+40){tombe(q,q.d*q.v,0);jette();G.cube=null;perd('Raté !')}}}
  else if(G.phase==='rate'||G.phase==='souffle'||G.phase==='arrive'){G.att-=d;
    if(G.phase!=='souffle'&&G.vies&&G.att<PAUSE-.75&&o.mode!=='pose'){ // l'oiseau revient se poser
      if(o.mode!=='revient'){o.mode='revient';o.cote=-1;o.x=sommet()-210;o.y=dessus()+190;G.dit='Prêt ?'}
      const u=1-Math.exp(-d*5.5);o.x+=(sommet()-o.x)*u;o.y+=(dessus()-o.y)*u;if(G.att<.12)o.mode='pose'}
    if(!G.vies){if((G.fin-=d)<=0)G.fini=true}else if(G.att<=0)passe()}
  G.tour.forEach(q=>q.e+=d);
  // l'oiseau
  if(o.mode==='assomme'){G.vh-=g*d;o.y=Math.max(dessus()-400,o.y+G.vh*d);o.x+=o.vx*d}else if(o.mode==='pose'){const v=1-Math.exp(-d*16);o.x+=(sommet()-o.x)*v;o.y+=(dessus()-o.y)*v}
  G.chute.forEach(c=>{c.vh-=g*d;c.h+=c.vh*d;c.x+=c.vx*d;c.r+=c.vx*d*.02});G.chute=G.chute.filter(c=>c.h>dessus()-700);
  G.plumes.forEach(p=>{p.a+=d;p.vh-=260*d;p.x+=p.vx*d;p.h+=p.vh*d});G.plumes=G.plumes.filter(p=>p.a<1.2);
  if(G.bulle&&(G.bulle.a+=d)>1.2)G.bulle=null;
  G.cam+=(Math.max(0,dessus()-120)-G.cam)*(1-Math.exp(-d*5));G.camx+=(sommet()-G.camx)*(1-Math.exp(-d*4));
}
// ——— dessin ———
const X=a=>W/2+a-G.camx,Y=h=>H-104-h+G.cam;
function rr(a,b,w,h,r,f,s,l){x.beginPath();x.roundRect(a,b,w,h,r);if(f){x.fillStyle=f;x.fill()}if(s){x.strokeStyle=s;x.lineWidth=l||3;x.stroke()}}
function cube(cx,h,c,r,e){x.save();x.translate(X(cx),Y(h)-S/2);if(r)x.rotate(r);if(e!=null&&e<.2){const z=Math.sin(e/.2*Math.PI)*.16;x.translate(0,S/2);x.scale(1+z*.4,1-z);x.translate(0,-S/2)}
  rr(-LG/2+1.5,-S/2+1.5,LG-3,S-3,8,c,N,3);x.fillStyle='#ffffff60';x.beginPath();x.roundRect(-LG/2+7,-S/2+5,LG-14,5,3);x.fill();x.fillStyle='#00000024';x.beginPath();x.roundRect(-LG/2+4,S/2-9,LG-8,6,4);x.fill();
  x.fillStyle=N;[-9,9].forEach(a=>{x.beginPath();x.arc(a,0,2.6,0,7);x.fill()});x.strokeStyle=N;x.lineWidth=2.2;x.lineCap='round';x.beginPath();x.arc(0,1,4.5,.35,Math.PI-.35);x.stroke();x.restore()}
function oiseau(){const o=G.ois,vol=o.mode==='vole'||(o.mode==='revient'&&o.y>dessus()+6),ko=o.mode==='assomme';x.save();x.translate(X(o.x),Y(o.y)-17);if(ko)x.rotate(Math.sin(G.t*14)*.18);if(o.cote<0)x.scale(-1,1);x.lineWidth=2.6;x.strokeStyle=N;x.lineJoin=x.lineCap='round';
  if(!vol){x.strokeStyle='#e8842a';x.lineWidth=3;x.beginPath();x.moveTo(-5,12);x.lineTo(-5,17);x.moveTo(5,12);x.lineTo(5,17);x.stroke();x.strokeStyle=N;x.lineWidth=2.6}
  x.fillStyle='#2f8fe0';x.beginPath();x.moveTo(-13,2);x.lineTo(-27,-5);x.lineTo(-25,5);x.lineTo(-14,9);x.closePath();x.fill();x.stroke();
  x.fillStyle='#4fb4ff';x.beginPath();x.ellipse(0,0,17,15,0,0,7);x.fill();x.stroke();x.fillStyle='#fff3cf';x.beginPath();x.ellipse(5,6,9,7,0,0,7);x.fill();
  x.fillStyle='#ffb03b';x.beginPath();x.moveTo(15,-4);x.lineTo(26,0);x.lineTo(15,4);x.closePath();x.fill();x.stroke();
  x.strokeStyle=N;x.beginPath();x.moveTo(-2,-15);x.quadraticCurveTo(-7,-23,-1,-24);x.moveTo(1,-15);x.quadraticCurveTo(1,-22,7,-22);x.stroke();
  if(ko){x.beginPath();x.moveTo(4,-9);x.lineTo(11,-3);x.moveTo(11,-9);x.lineTo(4,-3);x.stroke()}else{x.fillStyle='#fff';x.beginPath();x.arc(8,-5,5,0,7);x.fill();x.lineWidth=1.8;x.stroke();x.fillStyle=N;x.beginPath();x.arc(9.4,-5,2.4,0,7);x.fill()}
  x.save();x.translate(-3,1);x.rotate(vol?Math.sin(G.t*30)*.95:.15);x.fillStyle='#2f8fe0';x.lineWidth=2.4;x.beginPath();x.ellipse(-7,vol?-5:2,11,6.5,-.35,0,7);x.fill();x.stroke();x.restore();x.restore()}
function dessine(){const x=G.x;x.setTransform(G.dpr*W/360,0,0,G.dpr*W/360,0,0);
  const g=x.createLinearGradient(0,0,0,H),m=Math.min(1,G.cam/900);g.addColorStop(0,m>.5?'#0d0726':'#2b1a66');g.addColorStop(1,m>.5?'#3a2a86':'#f08a7a');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle='#fff';for(let i=0;i<34;i++){const y=((i*97+G.cam*.15)%(H+20));x.globalAlpha=(1-y/H)*.8;x.beginPath();x.arc((i*71)%W,y,1+(i%3)*.5,0,7);x.fill()}x.globalAlpha=1;
  x.fillStyle='#ffffff30';for(let i=0;i<5;i++){const y=((i*190+G.cam*.45)%(H+160))-80,a=((i*137+G.t*7)%(W+140))-70;x.beginPath();x.ellipse(a,y,42,13,0,0,7);x.ellipse(a+20,y-10,24,13,0,0,7);x.fill()}
  // la base
  const y=Y(0);x.fillStyle='#3d8f5a';x.beginPath();x.ellipse(W/2-G.camx*.6,y+76,330,66,0,0,7);x.fill();rr(X(0)-74,y,148,30,9,'#8a5a2c',N,3);rr(X(0)-58,y+28,116,60,8,'#6d4520',N,3);x.fillStyle='#ffffff30';x.fillRect(X(0)-66,y+6,132,5);
  G.tour.forEach((q,i)=>{if(Y(i*S)-S<H+10)cube(q.x,i*S,q.c,0,q.e)});G.chute.forEach(c=>cube(c.x,c.h,c.c,c.r));
  [G.suite,G.cube].forEach(q=>{if(!q)return;const v=Math.round((q.v-120)/40);x.strokeStyle='#ffffff90';x.lineWidth=3;x.lineCap='round';if(v>0)[-7,0,7].forEach((a,i)=>{const b=X(q.x)-q.d*(LG/2+8),c=Y(q.h)-S/2+a;x.beginPath();x.moveTo(b,c);x.lineTo(b-q.d*(v*9+i%2*8),c);x.stroke()});cube(q.x,q.h,q.c);if(q.pile)cube(q.x,q.h+S,q.c2)});
  x.fillStyle='#4fb4ff';G.plumes.forEach(p=>{x.globalAlpha=Math.max(0,1-p.a/1.2);x.beginPath();x.ellipse(X(p.x),Y(p.h),7,3,p.a*6,0,7);x.fill()});x.globalAlpha=1;
  if(G.ois.mode!=='loin')oiseau();
  if(G.bulle){const b=G.bulle;x.globalAlpha=Math.min(1,(1.2-b.a)*3);x.font='bold 27px Georgia,serif';x.textAlign='center';x.lineWidth=6;x.strokeStyle=N;x.lineJoin='round';const yy=Y(b.h)-104-b.a*26,xx=W/2;x.strokeText(b.t,xx,yy);x.fillStyle=b.c;x.fillText(b.t,xx,yy);x.globalAlpha=1}
  petite();
  const m2=G.fini&&!G.vies?'Tu as perdu tes 3 cœurs':G.phase==='attend'?'Prêt ?':G.dit;if(m2){x.font='bold 19px Georgia,serif';x.textAlign='center';const w=x.measureText(m2).width+34;rr(W/2-w/2,H-50,w,36,16,'#2a1450e8','#ffd27a',1.5);x.fillStyle='#fff7e8';x.fillText(m2,W/2,H-26)}
}
/* en haut à droite : la tour de l'autre, en petit */
function petite(){const l=G.lui?G.lui.t:[],n=Math.min(9,l.length),k=.29,cx=W-46,bas=112;x.save();rr(W-86,10,76,116,12,G.luiAie!=null&&G.t-G.luiAie<.8?'#8a1f3ce0':'#2a1450d0','#5b3f94',1.5);x.beginPath();x.roundRect(W-86,10,76,116,12);x.clip();
  const der=l.slice(-n),ref=der.length?der[der.length-1]:0;if(n===l.length)rr(cx-ref*k-22,bas,44,20,3,'#8a5a2c');
  der.forEach((a,i)=>rr(cx+(a-ref)*k-LG*k/2,bas-(i+1)*S*k,LG*k,S*k-1,2.5,COUL[(l.length-n+i)%7]));
  x.font='17px serif';x.textAlign='center';x.fillStyle='#fff';x.fillText(G.avaLui,cx,bas-n*S*k-3);x.restore()}
function boucle(t){if(!G)return;const d=Math.min(.033,(t-G.av)/1000||0);G.av=t;
  if(!G.fini){if(G.phase==='attend'){if(G.heure()>=G.t0+DEPART){G.phase='arrive';G.att=PAUSE}}else avance(d)}
  dessine();raf=requestAnimationFrame(boucle)}
addEventListener('pointerdown',e=>{if(G&&e.target.closest&&e.target.closest('#perchoir')){e.preventDefault();touche()}});
addEventListener('keydown',e=>{if(G&&!G.fini&&e.key===' '&&!e.repeat&&!e.target.closest('button,input,a')){e.preventDefault();touche()}});
M.test={etat:()=>G,touche,avance,vol,ep,saut,sommet};
return M;
})();
