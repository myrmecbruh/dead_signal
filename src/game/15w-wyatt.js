/* ---------- Wyatt fork: floors, the surface, build mode ---------- */
const FOG0=[.03,.04,.05],FOG1=[.17,.14,.22];let CLR=0,AMB=.13;
/* signal clarity rises with every floor: B5 = 0 (pure static) ... B1 = 1 (nearly clear) */
function applyFloor(){const f=S?S.floor:1;CLR=Math.max(0,Math.min(1,(f-1)/4));for(let i=0;i<3;i++)FOG[i]=FOG0[i]+(FOG1[i]-FOG0[i])*CLR;AMB=.13+.1*CLR;
 try{$('vig').style.opacity=String(1-.45*CLR);$('flr').textContent=FLOORS[f].code+' · '+FLOORS[f].n}catch(e){}}
function pickW(m){let r=Math.random()*Object.values(m).reduce((a,b)=>a+b,0);for(const[k,w]of Object.entries(m)){if((r-=w)<=0)return k}return 'mite'}
const CORE_L=()=>({g:Array(9).fill(0),wl:[],pc:4,cn:[],en:[[1,0,-1],[5,1,0],[7,0,1],[3,-1,0]]});
function ascend(){const nf=S.floor+1;tone(220,1.2,'sine',.08,3);tone(330,1.2,'sine',.05,3);hiss(1,.15,3000);flashCut();
 if(nf>=FLOORS.length){toSurface();return}
 S.below.push({f:S.floor,k:[...S.tiles.keys()].map(k=>k.split(',').map(Number))});
 S.floor=nf;applyFloor();
 S.tiles=new Map([['0,0',{t:'core',L:CORE_L(),born:S.time,cd:0,aim:0}]]);
 S.cans=[];S.en=[];S.breaches=[];S.cracks=[];S.shots=[];S.items=[];S.orbs=[];S.fields=[];S.nades=[];S.dmgI=[];S.boss=null;S.bsig=null;S.stairOK=0;S.snc=null;
 for(const w of S.rails)w.off=0;buildWalls();S.brT=Math.max(S.brT,10);S.spawnT=3;
 Object.assign(S.pl,{x:0,z:0,y:-20,vx:0,vz:0,vy:32});S.skyT=4;S.skyDir=-1;S.inv=4;S.lgx=0;S.lgz=0;
 $('warn').textContent=FLOORS[nf].code+' · '+FLOORS[nf].n.toUpperCase();S.warnT=3.2;toast(FLOORS[nf].tip);S.picks.push([S.time|0,'floor',FLOORS[nf].code])}
function flashCut(){try{$('cut').classList.remove('go');void $('cut').offsetWidth;$('cut').classList.add('go')}catch(e){}}
function toSurface(){S.won=1;S.mode='win';S.en=[];S.shots=[];S.breaches=[];S.boss=null;CLR=1;FOG[0]=.62;FOG[1]=.66;FOG[2]=.74;AMB=.55;try{$('vig').style.opacity='.2'}catch(e){}
 $('warn').textContent='YOU REACHED THE SURFACE';S.warnT=5;[262,330,392,523].forEach((f0,i)=>setTimeout(()=>tone(f0,1.6,'sine',.06),i*180));
 S.picks.push([S.time|0,'floor','surface']);setTimeout(()=>{if(S.mode==='win'){S.mode='play';S.lastHit='reached the surface';over()}},3600)}
/* draw the floors you climbed out of, far below, as dim slabs */
function drawBelow(){for(const b of S.below){const y=-34*(S.floor-b.f),c=scl([.3,.3,.34],.5+.3*CLR);for(const[x,z]of b.k)box(x*T,y,z*T,T-.4,1.2,T-.4,0,c)}}
/* the Stairwell's column of light */
function drawStair(tl,t){if(BM===1)return;const cx=tl.px,cz=tl.pz;for(let y=0;y<12;y+=.8){const f=Math.pow(1-y/12,1.2)*(.7+.3*Math.sin(t*3+y));pt(3,cx,y,cz,2.6,[f,f,f*1.05])}
 for(let i=0;i<10;i++){const a=t*1.5+i*.628,r=1.3+.2*Math.sin(t*4+i);db(cx+Math.cos(a)*r,.06+((t*.8+i*.1)%1)*3,cz+Math.sin(a)*r,.16,.16,.16,a,Z3,[.9,.95,1])}
 db(cx,.03,cz,2.4,.04,2.4,t*.4,Z3,scl([.9,.95,1],.5+.2*Math.sin(t*5)))}
/* ---- build mode: place traps and turrets on your plates with scrap ---- */
function enterBuild(){if(!S||S.mode!=='play')return;S.mode='build';S.cands=[];S.bsel=S.bsel||'turret';S.bcell=null;mdown=false;unlock();renderBuild();$('bpanel').classList.remove('hidden');tone(520,.1,'triangle',.04)}
function exitBuild(){if(S.mode!=='build')return;$('bpanel').classList.add('hidden');S.mode='play';lock()}
function cellFree(k){return S.cells.has(k)&&!S.items.some(i=>i.c===k)&&!S.pcell.has(k)}
function buildAt(k){const d=ITEMS[S.bsel];if(!k||!d)return;if(S.items.length>=ITEM_MAX){toast('This floor holds '+ITEM_MAX+' builds at most');return}
 if(!cellFree(k)){toast('That cell is taken');tone(120,.15,'square',.04);return}if(S.coins<d.cost){toast('Not enough scrap');tone(120,.15,'square',.04);return}
 S.coins-=d.cost;S.scrapOut+=d.cost;const[X,Z]=k.split(',').map(Number);S.items.push({k:S.bsel,c:k,x:X*CS,z:Z*CS,cd:0,fire:-9});S.picks.push([S.time|0,'build',S.bsel]);
 S.snc=new Set(S.items.filter(i=>i.k==='snare').map(i=>i.c));burst(X*CS,.4,Z*CS,d.ac,16,4);tone(700,.12,'triangle',.05,1.4);renderBuild()}
function renderBuild(){if(!S)return;$('bscrap').textContent=S.coins+' scrap · '+S.items.length+'/'+ITEM_MAX+' built on this floor';
 $('bitems').innerHTML=Object.entries(ITEMS).map(([k,d])=>`<button class="pick${S.bsel===k?' sel':''}${S.coins<d.cost?' off':''}" data-k="${k}"><small>${d.cost} scrap</small><b style="color:rgb(${d.ac.map(v=>v*255|0)})">${d.name}</b><span>${d.desc}</span></button>`).join('');
 $('bitems').querySelectorAll('.pick').forEach(b=>b.onclick=()=>{S.bsel=b.dataset.k;renderBuild()})}
function buildPick(){/* in build view: which cell is under the pointer */const pt=S.ov&&S.mouse?(()=>{const k=Math.tan(.625),a=W/H,nx=S.mouse[0]/innerWidth*2-1,ny=1-S.mouse[1]/innerHeight*2;return[S.ov.cx+nx*k*a*S.ov.h,S.ov.cz-ny*k*S.ov.h]})():[S.pl.x,S.pl.z];
 const k=gk(Math.round(pt[0]/CS),Math.round(pt[1]/CS));S.bcell=S.cells.has(k)?k:null}
function itemsUpdate(dt){const p=S.pl,tm=S.dmgMul*S.turMul;
 for(const it of S.items){it.cd-=dt;
  if(it.k==='turret'){if(it.cd>0)continue;const o=[it.x,1.3,it.z];let best=null,bd=16;for(const e of S.en){if(e.dead||e.y<-1)continue;const d=Math.hypot(e.x-it.x,e.z-it.z);if(d<bd&&rayWalls(o,norm(sub([e.x,e.y,e.z],o)),Math.hypot(e.x-o[0],e.y-o[1],e.z-o[2]))>=d-.5){bd=d;best=e}}
   if(best){it.cd=.55;it.aim=Math.atan2(best.x-it.x,best.z-it.z);damage(best,11*tm);S.lines.push({a:o,b:[best.x,best.y,best.z],c:ITEMS.turret.ac,life:.07,max:.07});tone(950,.04,'square',.012,.5)}else it.cd=.15}
  else if(it.k==='spikes'){if(it.cd>0)continue;it.cd=1.5;it.fire=S.time;let h=0;for(const e of S.en)if(!e.dead&&!e.climb&&!EN[e.k].fly&&Math.abs(e.x-it.x)<CS/2&&Math.abs(e.z-it.z)<CS/2&&e.y<2.5){damage(e,45*tm);h++}if(h)tone(180,.1,'sawtooth',.03,.4)}
  else if(it.k==='mine'){for(const e of S.en)if(!e.dead&&!e.climb&&e.y<2.5&&Math.hypot(e.x-it.x,e.z-it.z)<1.3){it.used=1;break}
   if(it.used){S.lt.push({x:it.x,y:1,z:it.z,r:14,c:[1,1,1],life:.4,max:.4});burst(it.x,.5,it.z,[1,1,1],24,8);for(let i=0;i<20;i++)S.fx.push({x:it.x,y:.5,z:it.z,vx:rnd(-9,9),vy:rnd(1,6),vz:rnd(-9,9),life:.5,c:TVB[i%7],s:.2,g:6});tone(70,.5,'sawtooth',.09,.4);hiss(.5,.2,900);S.shake=Math.max(S.shake,.25);
    for(const e of S.en){if(e.dead)continue;const dx=e.x-it.x,dz=e.z-it.z,d=Math.hypot(dx,dz);if(d<4.5&&e.y<4){damage(e,150*tm);if(!isBoss(e)&&!e.climb&&d>.01){e.x+=dx/d*2;e.z+=dz/d*2}}}}}}
 if(S.items.some(i=>i.used)){S.items=S.items.filter(i=>!i.used);S.snc=new Set(S.items.filter(i=>i.k==='snare').map(i=>i.c))}}
function itemsRender(t){for(const it of S.items){const d=ITEMS[it.k],x=it.x,z=it.z;
 if(it.k==='turret'){const a=it.aim||0;box(x,.35,z,.9,.7,.9,0,[.3,.29,.28]);box(x,.85,z,.5,.3,.5,0,[.36,.34,.32]);box(x,1.25,z,.7,.4,.9,a,[.42,.34,.26],scl(d.ac,.25));box(x+Math.sin(a)*.6,1.25,z+Math.cos(a)*.6,.14,.14,.6,a,Z3,d.ac)}
 else if(it.k==='spikes'){const k=(S.time-it.fire)/.35,up=k<1?1-k:0;for(let q=0;q<5;q++){const ox=((q%3)-1)*1.1+(q>2?.55:0),oz=(q>2?.8:-.5);box(x+ox,.15+up*.4,z+oz,.18,.3+up*.8,.18,.785,[.62,.6,.58],up>.1?scl(d.ac,.6):scl(d.ac,.15))}box(x,.02,z,CS-.8,.02,CS-.8,0,Z3,scl(d.ac,.12))}
 else if(it.k==='snare'){box(x,.03,z,CS-.6,.03,CS-.6,0,Z3,scl(d.ac,.2+.12*Math.sin(t*4+x)));for(let q=0;q<3;q++){const a=t*(1+q*.4)+q*2;box(x+Math.cos(a)*1.4,.15,z+Math.sin(a)*1.4,.3,.08,.3,a,Z3,d.ac)}}
 else if(it.k==='mine'){box(x,.08,z,.7,.12,.7,t,[.15,.15,.15]);for(let i=0;i<7;i++)box(x+(i-3)*.08,.16,z,.08,.04,.4,0,Z3,scl(TVB[i],.6));box(x,.24,z,.12,.08,.12,0,Z3,Math.sin(t*6)>0?[1,1,1]:[.2,.2,.2])}}}
function buildOverlay(t){if(S.mode!=='build')return;gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);
 for(const[k]of S.cells){const[X,Z]=k.split(',').map(Number),free=cellFree(k);if(free)box(X*CS,.05,Z*CS,CS-.5,.05,CS-.5,0,Z3,[.25,.25,.3],.25)}
 if(S.bcell){const[X,Z]=S.bcell.split(',').map(Number),d=ITEMS[S.bsel],ok=cellFree(S.bcell)&&S.coins>=d.cost&&S.items.length<ITEM_MAX,c=ok?d.ac:[1,.15,.2];
  box(X*CS,.5,Z*CS,CS-.3,1,CS-.3,0,Z3,scl(c,.45+.2*Math.sin(t*8)),.6);if(S.bsel==='turret'&&ok)for(let i=0;i<32;i++){const a=i/32*6.283;box(X*CS+Math.cos(a)*16,.3,Z*CS+Math.sin(a)*16,.5,.2,.5,0,Z3,scl(d.ac,.5),.5)}}
 gl.depthMask(true);gl.disable(gl.BLEND)}
/* wiring */
$('bdone').onclick=()=>exitBuild();
