/* ---------- Wyatt fork: floors, the surface, build mode ---------- */
const FOG0=[.03,.04,.05],FOG1=[.17,.14,.22];let CLR=0,AMB=.13;
/* signal clarity rises with every floor: B5 = 0 (pure static) ... B1 = 1 (nearly clear) */
function applyFloor(){const f=S?S.floor:1;CLR=Math.max(0,Math.min(1,(f-1)/4));for(let i=0;i<3;i++)FOG[i]=FOG0[i]+(FOG1[i]-FOG0[i])*CLR;AMB=.13+.1*CLR;
 try{$('vig').style.opacity=String(1-.45*CLR);$('flr').textContent=FLOORS[f].code+' · '+FLOORS[f].n}catch(e){}}
function pickW(m){let r=Math.random()*Object.values(m).reduce((a,b)=>a+b,0);for(const[k,w]of Object.entries(m)){if((r-=w)<=0)return k}return 'mite'}
/* a landing plate; over stairs (rd) it has a hole above the stairs' centre cell and its middle is the cell the stairs come out on */
const CORE_L=rd=>{const g=Array(9).fill(0);if(rd)g[4]=1;return{g,wl:[],pc:rd?(1+rd[1])*3+1+rd[0]:4,cn:[],en:[[1,0,-1],[5,1,0],[7,0,1],[3,-1,0]]}};
/* beating a boss lays a free Stairwell on the top deck: you must place it */
function forceStair(){S.stairDue=0;if(S.won||[...S.tiles.values()].some(q=>q.t==='stair'&&(q.lv||0)===S.maxDeck))return;S.bdeck=S.maxDeck;let L=genLayout('stair'),tr=0;while(!validAny(L)&&tr++<30)L=genLayout('stair');if(!validAny(L))return;
 S.mode='place';S.pan=[0,0];S.placing='stair';S.forced=1;S.L=L;S.rk=0;S.static=.35;S.sel=null;S.placeAt=performance.now()+400;mdown=false;unlock();$('hint').classList.remove('hidden');S.picks.push([S.time|0,'tile','stair',0]);
 $('warn').textContent='FREE STAIRWELL';S.warnT=3;toast(S.maxDeck>=FLOORS.length-2?'Place the Stairwell: these stairs lead to the surface':'Place the Stairwell: it climbs to a new deck right above it')}
function flashCut(){try{$('cut').classList.remove('go');void $('cut').offsetWidth;$('cut').classList.add('go')}catch(e){}}
function toSurface(){S.won=1;S.mode='win';S.en=[];S.shots=[];S.breaches=[];S.boss=null;CLR=1;FOG[0]=.62;FOG[1]=.66;FOG[2]=.74;AMB=.55;try{$('vig').style.opacity='.2'}catch(e){}
 $('warn').textContent='YOU REACHED THE SURFACE';S.warnT=5;sfx('surface')||[262,330,392,523].forEach((f0,i)=>setTimeout(()=>tone(f0,1.6,'sine',.06),i*180));
 S.picks.push([S.time|0,'floor','surface']);setTimeout(()=>{if(S.mode==='win'){S.mode='play';S.lastHit='reached the surface';over()}},3600)}
/* the Stairwell: 10 solid steps climbing one full deck over a cell and a half, straight up to the plate above, side rails following the slope, and a light at the top */
function drawStair(tl,t){const L=tl.L;if(!L.rd)return;const[dx,dz]=L.rd,[x,z]=[Math.round(tl.px/T),Math.round(tl.pz/T)],X1=3*x,Z1=3*z,x0=(X1-dx)*CS,z0=(Z1-dz)*CS,run=1.5*CS,N=10,w=CS-.5;
 for(let i=0;i<N;i++){const s0=(i+.5)/N,top=LH*(i+1)/N,cx=x0+dx*run*s0,cz=z0+dz*run*s0;MAT=1;sb(cx,top-.2,cz,dx?run/N+.02:w,.4,dz?run/N+.02:w,0,i%2?[.5,.5,.54]:[.46,.46,.5]);MAT=6;for(const sd of[-1,1])sb(cx+dz*sd*(w/2-.12),top-.75,cz+dx*sd*(w/2-.12),dx?run/N+.06:.24,1,dz?run/N+.06:.24,0,[.34,.33,.38]);MAT=0;/* open treads on two stringers: you can see (and walk) under the stairs */sb(cx,top+.02,cz,dx?run/N*.3:w,.04,dz?run/N*.3:w,0,Z3,scl(TILES.stair.ac,.25))}
 for(const sd of[-1,1])for(let i=0;i<=N;i+=2){const s0=i/N,cx=x0+dx*run*s0+dz*sd*(w/2),cz=z0+dz*run*s0+dx*sd*(w/2),h=LH*s0;sb(cx,h+.5,cz,.12,1,.12,0,[.42,.4,.46]);if(i<N){const s1=(i+1)/N;sb(x0+dx*run*s1+dz*sd*(w/2),LH*s1+1,z0+dz*run*s1+dx*sd*(w/2),dx?run/6:.1,.08,dz?run/6:.1,0,[.5,.48,.52],scl(TILES.stair.ac,.3))}}
 {const px=x0+dx*run*.92,pz=z0+dz*run*.92;for(const sd of[-1,1])sb(px+dz*sd*(w/2-.12),(LH-1)/2,pz+dx*sd*(w/2-.12),.3,LH-1,.3,0,[.3,.3,.34])}
 if(BM===1)return;const tx=x0+dx*run,tz=z0+dz*run,ty=tl.py+LH;
 for(let y=0;y<5;y+=.7){const f=Math.pow(1-y/5,1.4)*(.5+.3*Math.sin(t*3+y));pt(3,tx-dx*.6,ty+y,tz-dz*.6,2,[f,f,f*1.05])}
 for(let i=0;i<6;i++){const a=t*1.5+i*1.05,r=.9;db(tx-dx*.6+Math.cos(a)*r,LH+.3+((t*.8+i*.17)%1)*2,tz-dz*.6+Math.sin(a)*r,.12,.12,.12,a,Z3,[.9,.95,1])}}
/* ---- build mode: place traps and turrets on your plates with scrap ---- */
function enterBuild(){if(!S||S.mode!=='play')return;S.mode='build';S.pan=[0,0];S.bdeck=S.maxDeck||0;S.cands=[];S.bsel=S.bsel||'turret';S.bcell=null;mdown=false;unlock();renderBuild();$('bpanel').classList.remove('hidden');sfx('ui_click')||tone(520,.1,'triangle',.04)}
function exitBuild(){if(S.mode!=='build')return;$('bpanel').classList.add('hidden');S.mode='play';lock()}
function cellFree(k){const c=S.cells.get(k);return !!c&&!c.ramp&&!S.items.some(i=>i.c===k)&&!S.pcell.has(k)}
function buildAt(k){const d=ITEMS[S.bsel];if(!k||!d)return;if(S.items.length>=ITEM_MAX){toast('This floor holds '+ITEM_MAX+' builds at most');return}
 if(!cellFree(k)){toast('That cell is taken');tone(120,.15,'square',.04);return}if(S.coins<d.cost){toast('Not enough scrap');tone(120,.15,'square',.04);return}
 S.coins-=d.cost;S.scrapOut+=d.cost;const[X,Z,lv=0]=k.split(',').map(Number);S.items.push({k:S.bsel,c:k,x:X*CS,z:Z*CS,y:lv*LH,lv,cd:0,fire:-9});S.picks.push([S.time|0,'build',S.bsel]);
 S.snc=new Set(S.items.filter(i=>i.k==='snare').map(i=>i.c));burst(X*CS,lv*LH+.4,Z*CS,d.ac,16,4);sfx('place',{r:1.3})||tone(700,.12,'triangle',.05,1.4);renderBuild()}
function renderBuild(){if(!S)return;$('bscrap').textContent=S.coins+' scrap · '+S.items.length+'/'+ITEM_MAX+' built on this floor';
 $('bitems').innerHTML=Object.entries(ITEMS).map(([k,d])=>`<button class="pick${S.bsel===k?' sel':''}${S.coins<d.cost?' off':''}" data-k="${k}">${icoK('i_'+k).replace('class="ico"','class="cico"')}<small>${d.cost} scrap</small><b style="color:rgb(${d.ac.map(v=>v*255|0)})">${d.name}</b><span>${d.desc}</span></button>`).join('');
 $('bitems').querySelectorAll('.pick').forEach(b=>b.onclick=()=>{S.bsel=b.dataset.k;renderBuild()})}
function buildPick(){/* in build view: which cell is under the pointer */const pt=S.ov&&S.mouse?(()=>{const k=Math.tan(.625),a=W/H,R=cvR(),nx=(S.mouse[0]-R.left)/R.width*2-1,ny=1-(S.mouse[1]-R.top)/R.height*2;return[S.ov.cx+nx*k*a*S.ov.h,S.ov.cz-ny*k*S.ov.h]})():[S.pl.x,S.pl.z];
 const k=gk(Math.round(pt[0]/CS),Math.round(pt[1]/CS),S.bdeck||0);S.bcell=S.cells.has(k)?k:null}
function itemsUpdate(dt){const p=S.pl,tm=S.dmgMul*S.turMul;
 for(const it of S.items){it.cd-=dt;
  if(it.k==='turret'){if(it.cd>0)continue;const o=[it.x,(it.y||0)+1.3,it.z];let best=null,bd=16;for(const e of S.en){if(e.dead||e.y<(e.base||0)-1)continue;const d=Math.hypot(e.x-it.x,e.z-it.z);if(d<bd&&rayWalls(o,norm(sub([e.x,e.y,e.z],o)),Math.hypot(e.x-o[0],e.y-o[1],e.z-o[2]))>=d-.5){bd=d;best=e}}
   if(best){it.cd=.55;it.aim=Math.atan2(best.x-it.x,best.z-it.z);damage(best,11*tm);S.lines.push({a:o,b:[best.x,best.y,best.z],c:ITEMS.turret.ac,life:.07,max:.07});sfx('carrier',{x:it.x,z:it.z,v:.6,r:1.15})||tone(950,.04,'square',.012,.5)}else it.cd=.15}
  else if(it.k==='spikes'){if(it.cd>0)continue;it.cd=1.5;it.fire=S.time;let h=0;for(const e of S.en)if(!e.dead&&!e.climb&&!EN[e.k].fly&&Math.abs(e.x-it.x)<CS/2&&Math.abs(e.z-it.z)<CS/2&&Math.abs(e.y-(it.y||0)-.8)<1.8){damage(e,45*tm);h++}if(h)sfx('spike',{x:it.x,z:it.z})||tone(180,.1,'sawtooth',.03,.4)}
  else if(it.k==='mine'){for(const e of S.en)if(!e.dead&&!e.climb&&Math.abs(e.y-(it.y||0)-.8)<1.8&&Math.hypot(e.x-it.x,e.z-it.z)<1.3){it.used=1;break}
   if(it.used){S.lt.push({x:it.x,y:(it.y||0)+1,z:it.z,r:14,c:[1,1,1],life:.4,max:.4});burst(it.x,(it.y||0)+.5,it.z,[1,1,1],24,8);for(let i=0;i<20;i++)S.fx.push({x:it.x,y:(it.y||0)+.5,z:it.z,vx:rnd(-9,9),vy:rnd(1,6),vz:rnd(-9,9),life:.5,c:TVB[i%7],s:.2,g:6});tone(70,.5,'sawtooth',.09,.4);hiss(.5,.2,900);S.shake=Math.max(S.shake,.25);
    for(const e of S.en){if(e.dead)continue;const dx=e.x-it.x,dz=e.z-it.z,d=Math.hypot(dx,dz);if(d<4.5&&Math.abs(e.y-(it.y||0)-1)<3){damage(e,150*tm);if(!isBoss(e)&&!e.climb&&d>.01){e.x+=dx/d*2;e.z+=dz/d*2}}}}}}
 if(S.items.some(i=>i.used)){S.items=S.items.filter(i=>!i.used);S.snc=new Set(S.items.filter(i=>i.k==='snare').map(i=>i.c))}}
function itemsRender(t){for(const it of S.items){YOFF=it.y||0;const d=ITEMS[it.k],x=it.x,z=it.z;
 if(MODELS){const gl2=.8+.4*Math.sin(t*4+x);if(it.k==='turret'){mdl('i_turret',x,0,z,0,{e:gl2});mdl('i_turret',x,0,z,0,{p:'head',yr:it.aim||0,e:1.2})}
  else if(it.k==='spikes'){const k=(S.time-it.fire)/.35,up=k<1?1-k:0;for(const[ox,oz]of[[-1.15,-1.15],[1.15,-1.15],[-1.15,1.15],[1.15,1.15]]){mdl('i_spikes',x+ox,0,z+oz,0,{s:1.3,e:.6+up});mdl('i_spikes',x+ox,0,z+oz,0,{p:'spikes',s:1.3,dy:-.42*(1-up)})}MAT=1;box(x,.02,z,CS-.8,.02,CS-.8,0,[.3,.28,.29],scl(d.ac,.07));MAT=0}
  else if(it.k==='snare'){mdl('i_snare',x,0,z,t*.4,{s:1.3,e:gl2});MAT=1;box(x,.03,z,CS-.6,.03,CS-.6,0,[.3,.28,.32],scl(d.ac,.12+.07*Math.sin(t*4+x)));MAT=0;for(let q=0;q<3;q++){const a=t*(1+q*.4)+q*2;box(x+Math.cos(a)*1.4,.15,z+Math.sin(a)*1.4,.3,.08,.3,a,Z3,d.ac)}}
  else mdl('i_mine',x,0,z,.6,{s:1.2,e:Math.sin(t*6)>0?1.5:.4})}
 else if(it.k==='turret'){const a=it.aim||0;box(x,.35,z,.9,.7,.9,0,[.3,.29,.28]);box(x,.85,z,.5,.3,.5,0,[.36,.34,.32]);box(x,1.25,z,.7,.4,.9,a,[.42,.34,.26],scl(d.ac,.25));box(x+Math.sin(a)*.6,1.25,z+Math.cos(a)*.6,.14,.14,.6,a,Z3,d.ac)}
 else if(it.k==='spikes'){const k=(S.time-it.fire)/.35,up=k<1?1-k:0;for(let q=0;q<5;q++){const ox=((q%3)-1)*1.1+(q>2?.55:0),oz=(q>2?.8:-.5);box(x+ox,.15+up*.4,z+oz,.18,.3+up*.8,.18,.785,[.62,.6,.58],up>.1?scl(d.ac,.6):scl(d.ac,.15))}box(x,.02,z,CS-.8,.02,CS-.8,0,Z3,scl(d.ac,.12))}
 else if(it.k==='snare'){box(x,.03,z,CS-.6,.03,CS-.6,0,Z3,scl(d.ac,.2+.12*Math.sin(t*4+x)));for(let q=0;q<3;q++){const a=t*(1+q*.4)+q*2;box(x+Math.cos(a)*1.4,.15,z+Math.sin(a)*1.4,.3,.08,.3,a,Z3,d.ac)}}
 else if(it.k==='mine'){box(x,.08,z,.7,.12,.7,t,[.15,.15,.15]);for(let i=0;i<7;i++)box(x+(i-3)*.08,.16,z,.08,.04,.4,0,Z3,scl(TVB[i],.6));box(x,.24,z,.12,.08,.12,0,Z3,Math.sin(t*6)>0?[1,1,1]:[.2,.2,.2])}}}
function buildOverlay(t){if(S.mode!=='build')return;gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);
 YOFF=(S.bdeck||0)*LH;for(const[k,c]of S.cells){if(c.lv!==(S.bdeck||0))continue;const[X,Z]=k.split(',').map(Number),free=cellFree(k);if(free)box(X*CS,.05,Z*CS,CS-.5,.05,CS-.5,0,Z3,[.25,.25,.3],.25)}
 if(S.bcell){const[X,Z]=S.bcell.split(',').map(Number),d=ITEMS[S.bsel],ok=cellFree(S.bcell)&&S.coins>=d.cost&&S.items.length<ITEM_MAX,c=ok?d.ac:[1,.15,.2];
  box(X*CS,.5,Z*CS,CS-.3,1,CS-.3,0,Z3,scl(c,.45+.2*Math.sin(t*8)),.6);if(S.bsel==='turret'&&ok)for(let i=0;i<32;i++){const a=i/32*6.283;box(X*CS+Math.cos(a)*16,.3,Z*CS+Math.sin(a)*16,.5,.2,.5,0,Z3,scl(d.ac,.5),.5)}}
 YOFF=0;gl.depthMask(true);gl.disable(gl.BLEND)}
/* wiring */
$('bdone').onclick=()=>exitBuild();
