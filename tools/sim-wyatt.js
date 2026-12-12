// Wyatt fork checks: build mode, connected decks (walkable stairs, links, live lower decks), the surface, per-deck static mix. Usage: node tools/sim-wyatt.js index.html
const fs=require('fs');const html=fs.readFileSync(process.argv[2],'utf8');
let js=html.match(/<script>([\s\S]*?)<\/script>/g).pop().replace(/^<script>|<\/script>$/g,'');
js=js.replace(/\}\s*$/,'globalThis.__T={get S(){return S},get CLR(){return CLR},FOG,start,update,render,buildAt,enterBuild,exitBuild,mk,spawn,genLayout,cands,validPlace,buildWalls,damage,spawnBoss,levelUp,choose,back,place,floorH,rayWalls,key,LH,FLOORS,get CLRv(){return CLR}};}');
const noop=()=>{};const P=()=>new Proxy(function(){},{get:(t,k)=>typeof k==='string'&&/^[A-Z_0-9]+$/.test(k)?1:k==='createImageData'?(()=>({data:new Uint8ClampedArray(160*90*4)})):(k==='getAttribLocation'?()=>0:P()),apply:()=>P()});
const els={};function el(id){return els[id]||(els[id]={id,style:{},classList:{_s:new Set(),add(c){this._s.add(c)},remove(c){this._s.delete(c)},toggle(c,v){v?this._s.add(c):this._s.delete(c)},contains(c){return this._s.has(c)}},textContent:'',innerHTML:'',disabled:false,checked:false,firstChild:{textContent:''},querySelectorAll:()=>[],querySelector:()=>({focus:noop,textContent:''}),getContext:()=>P(),requestPointerLock:()=>Promise.resolve(),addEventListener:noop,getBoundingClientRect:()=>({left:0,top:0,width:150,height:150}),offsetWidth:150})}
globalThis.document={getElementById:el,addEventListener:noop,exitPointerLock:noop,pointerLockElement:null};globalThis.addEventListener=noop;globalThis.innerWidth=1280;globalThis.innerHeight=720;
globalThis.requestAnimationFrame=noop;globalThis.localStorage={getItem:k=>k.startsWith('dc_seen_')?'1':null,setItem:noop};globalThis.performance={now:()=>Date.now()};globalThis.setTimeout=f=>f();
eval(js);const T=globalThis.__T;let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
T.start('lineman');let S=T.S;S.pl.hp=S.pl.max=1e9;S.spawnT=S.brT=S.moleT=1e9;S.nextBoss=1e9;S.wT=1e9;
// build mode
S.coins=200;T.enterBuild();ok(S.mode==='build','B enters build mode');
const cells=[...S.cells.keys()].filter(k=>!S.pcell.has(k)&&!S.cells.get(k).ramp);S.bsel='turret';T.buildAt(cells[0]);S.bsel='mine';T.buildAt(cells[1]);S.bsel='spikes';T.buildAt(cells[2]);S.bsel='snare';T.buildAt(cells[3]);
ok(S.items.length===4&&S.coins===200-20-8-12-10,'four builds placed and paid for ('+S.coins+' scrap left)');T.buildAt(cells[0]);ok(S.items.length===4,'cannot build on a taken cell');
T.exitBuild();ok(S.mode==='play','B again leaves build mode');
const mine=S.items.find(i=>i.k==='mine');const e1=T.mk('husk',mine.x+.5,.8,mine.z);S.en.push(e1);T.update(1/60);ok(!S.items.some(i=>i.k==='mine')&&e1.hp<120,'mine goes off when static steps on it');
S.en=[];const tur=S.items.find(i=>i.k==='turret');const tc=[...S.cells.keys()].map(k=>k.split(',').map(Number)).find(([X,Z])=>{const d=Math.hypot(X*16/3-tur.x,Z*16/3-tur.z);return d>4&&d<12});const e2=T.mk('mite',tc[0]*16/3,.45,tc[1]*16/3);S.en.push(e2);const h2=e2.hp;for(let i=0;i<60;i++)T.update(1/60);ok(e2.hp<h2||e2.dead,'sentry gun shoots nearby static');
const sn=S.items.find(i=>i.k==='snare');const e3=T.mk('mite',sn.x,.45,sn.z);S.en.push(e3);ok(S.snc&&S.snc.has(sn.c),'snare cell registered for slowing');
T.render(16);ok(true,'renders with builds placed');
// connected decks: place a Stairwell on each deck, walk up it, land on the new deck
const fog0=T.FOG.slice();S.items=[];
function stairOn(lv){S.bdeck=lv;for(let t=0;t<60;t++){const L=T.genLayout('stair');for(const c of T.cands()){if(T.validPlace(c,L)){S.sel=c;S.placing='stair';S.L=L;if(T.place())return{c,L}}}}return null}
function walkUp(st){const p=S.pl,[dx,dz]=st.L.rd,x0=(3*st.c.x-dx)*16/3,z0=(3*st.c.z-dz)*16/3,run=8;Object.assign(p,{x:x0+dx*.3,z:z0+dz*.3,vx:0,vy:0,vz:0,ground:true});p.y=T.floorH(p.x,p.z,p.y).h;
 for(let s=-.1;s<=1.25&&S.mode==='play';s+=.025){p.x=x0+dx*run*s;p.z=z0+dz*run*s;p.vx=p.vz=0;T.update(1/60)}}
for(let lv=0;lv<5;lv++){S=T.S;S.en=[];const st=stairOn(lv);ok(!!st,'stairwell placed on deck '+lv);if(!st)break;
 if(lv<4){const land=S.tiles.get(T.key(st.c.x,st.c.z,lv+1));ok(land&&land.lv===lv+1&&S.maxDeck===lv+1&&land.L.g[4]===1,'  landing plate appears directly above, with a stairwell hole');
  const n0=S.tiles.size;walkUp(st);for(let i=0;i<30;i++)T.update(1/60);ok(S.pl.lv===lv+1&&S.floor===lv+2&&Math.abs(S.pl.y-(lv+1)*T.LH)<.3,'  walking up the stairs reaches '+T.FLOORS[S.floor].code+' (y '+S.pl.y.toFixed(1)+')');
  ok(T.cands().every(c=>c.lv===lv+1)&&S.tiles.size===n0&&[...S.tiles.values()].some(t=>(t.lv||0)===0),'  lower decks stay on the board; new plates only go on the top deck');T.render(16)}
 else{walkUp(st);ok(S.won&&(S.mode==='win'||S.mode==='over'),'the stairs off the top deck reach the surface')}}
ok(T.FOG[0]>fog0[0]&&T.CLRv>.99,'fog lifts and clarity rises with height');
// beating a boss forces a free Stairwell placement that cannot be backed out of
T.start('lineman');S=T.S;S.pl.hp=S.pl.max=1e9;S.spawnT=S.brT=S.moleT=1e9;S.nextBoss=1e9;S.wT=1e9;S.en=[];
T.spawnBoss();const bs=S.en.find(e=>e.k==='boss'||e.k==='anchor')||S.boss;T.damage(bs,1e9);for(let i=0;i<5;i++){T.update(1/60);if(S.mode==='lvl')T.choose(S.opts[0])}
ok(S.mode==='place'&&S.placing==='stair'&&S.forced,'boss kill starts a free, forced Stairwell placement');T.back();ok(S.mode==='place','  it cannot be backed out of');
// static follows you up: a mite at the foot of the first stairs climbs to the player on deck 1
T.start('lineman');S=T.S;S.pl.hp=S.pl.max=1e9;S.spawnT=S.brT=S.moleT=1e9;S.nextBoss=1e9;S.wT=1e9;S.en=[];
const s1=stairOn(0);{const[dx,dz]=s1.L.rd,mx=(3*s1.c.x-dx/4)*16/3,mz=(3*s1.c.z-dz/4)*16/3,o=h=>[mx-dz*6,h,mz-dx*6],d=[dz,0,dx];ok(T.rayWalls(o(9),d,12)>=12&&T.rayWalls(o(5.3),d,12)<12&&T.rayWalls(o(1),d,12)>=12,'stair sides block at the treads and rail, but shots pass above the rail and under the stairs')}
walkUp(s1);for(let i=0;i<30;i++)T.update(1/60);ok(S.pl.lv===1,'player is on deck 1');
const lk=[...S.lk.keys()].find(k=>k.split(',').length===2);const[lx,lz]=lk.split(',').map(Number);
const far=[...S.cells.keys()].filter(k=>k.split(',').length===2&&!S.cells.get(k).ramp).map(k=>k.split(',').map(Number)).sort((a,b)=>Math.hypot(b[0]-lx,b[1]-lz)-Math.hypot(a[0]-lx,a[1]-lz))[0];
const m=T.mk('mite',far[0]*16/3,.45,far[1]*16/3);m.lv=0;m.base=0;S.en.push(m);let up=0;for(let i=0;i<60*40&&!up;i++){S.pl.hp=1e9;T.update(1/60);if(m.lv===1)up=i}
ok(up>0,'static paths up the stairs to the next deck ('+(up/60).toFixed(1)+'s)');
let segL=new Set(S.segs.map(g=>g.lv||0));ok(segL.has(0)&&segL.has(1),'both decks have edges static can breach from');
// per-deck mix: deck 0 is B5, deck 2 is B3
T.start('tinker');S=T.S;S.pl.hp=S.pl.max=1e9;S.spawnT=S.brT=S.moleT=1e9;S.nextBoss=1e9;S.wT=1e9;S.time=300;
for(let lv=0;lv<2;lv++){const st=stairOn(lv)}const c={0:{},2:{}};S.en=[];for(let i=0;i<1500;i++){T.spawn();const e=S.en.pop();if(e&&c[e.lv])c[e.lv][e.k]=(c[e.lv][e.k]||0)+1}
console.log('     deck B5',JSON.stringify(c[0]),'| deck B3',JSON.stringify(c[2]));ok(!c[0].warden&&c[2].warden>0,'decks spawn different static (wardens only from B3)');
console.log(fails?fails+' failed':'all passed');process.exit(fails?1:0);
