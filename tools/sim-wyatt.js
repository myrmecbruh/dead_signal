// Wyatt fork checks: build mode, climbing floors to the surface, per-floor static mix. Usage: node tools/sim-wyatt.js index.html
const fs=require('fs');const html=fs.readFileSync(process.argv[2],'utf8');
let js=html.match(/<script>([\s\S]*?)<\/script>/g).pop().replace(/^<script>|<\/script>$/g,'');
js=js.replace(/\}\s*$/,'globalThis.__T={get S(){return S},get CLR(){return CLR},FOG,start,update,render,buildAt,enterBuild,exitBuild,mk,spawn,genLayout,cands,validPlace,buildWalls,damage,spawnBoss,levelUp,choose};}');
const noop=()=>{};const P=()=>new Proxy(function(){},{get:(t,k)=>typeof k==='string'&&/^[A-Z_0-9]+$/.test(k)?1:k==='createImageData'?(()=>({data:new Uint8ClampedArray(160*90*4)})):(k==='getAttribLocation'?()=>0:P()),apply:()=>P()});
const els={};function el(id){return els[id]||(els[id]={id,style:{},classList:{_s:new Set(),add(c){this._s.add(c)},remove(c){this._s.delete(c)},toggle(c,v){v?this._s.add(c):this._s.delete(c)},contains(c){return this._s.has(c)}},textContent:'',innerHTML:'',disabled:false,checked:false,firstChild:{textContent:''},querySelectorAll:()=>[],querySelector:()=>({focus:noop,textContent:''}),getContext:()=>P(),requestPointerLock:()=>Promise.resolve(),addEventListener:noop,getBoundingClientRect:()=>({left:0,top:0,width:150,height:150}),offsetWidth:150})}
globalThis.document={getElementById:el,addEventListener:noop,exitPointerLock:noop,pointerLockElement:null};globalThis.addEventListener=noop;globalThis.innerWidth=1280;globalThis.innerHeight=720;
globalThis.requestAnimationFrame=noop;globalThis.localStorage={getItem:k=>k.startsWith('dc_seen_')?'1':null,setItem:noop};globalThis.performance={now:()=>Date.now()};globalThis.setTimeout=f=>f();
eval(js);const T=globalThis.__T;let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
T.start('lineman');let S=T.S;S.pl.hp=S.pl.max=1e9;S.spawnT=S.brT=S.moleT=1e9;S.nextBoss=1e9;S.wT=1e9;
// build mode
S.coins=200;T.enterBuild();ok(S.mode==='build','B enters build mode');
const cells=[...S.cells.keys()].filter(k=>!S.pcell.has(k));S.bsel='turret';T.buildAt(cells[0]);S.bsel='mine';T.buildAt(cells[1]);S.bsel='spikes';T.buildAt(cells[2]);S.bsel='snare';T.buildAt(cells[3]);
ok(S.items.length===4&&S.coins===200-20-8-12-10,'four builds placed and paid for ('+S.coins+' scrap left)');T.buildAt(cells[0]);ok(S.items.length===4,'cannot build on a taken cell');
T.exitBuild();ok(S.mode==='play','B again leaves build mode');
const mine=S.items.find(i=>i.k==='mine');const e1=T.mk('husk',mine.x+.5,.8,mine.z);S.en.push(e1);T.update(1/60);ok(!S.items.some(i=>i.k==='mine')&&e1.hp<120,'mine goes off when static steps on it');
S.en=[];const tur=S.items.find(i=>i.k==='turret');const tc=[...S.cells.keys()].map(k=>k.split(',').map(Number)).find(([X,Z])=>{const d=Math.hypot(X*16/3-tur.x,Z*16/3-tur.z);return d>4&&d<12});const e2=T.mk('mite',tc[0]*16/3,.45,tc[1]*16/3);S.en.push(e2);const h2=e2.hp;for(let i=0;i<60;i++)T.update(1/60);ok(e2.hp<h2||e2.dead,'sentry gun shoots nearby static');
const sn=S.items.find(i=>i.k==='snare');const e3=T.mk('mite',sn.x,.45,sn.z);S.en.push(e3);ok(S.snc&&S.snc.has(sn.c),'snare cell registered for slowing');
T.render(16);ok(true,'renders with builds placed');
// climbing
const fog0=T.FOG.slice();
for(let f=1;f<=5;f++){S=T.S;const c=T.cands()[0];const L=T.genLayout('stair');S.tiles.set(c.k,{t:'stair',L,rk:0,born:-9,cd:0,aim:0});T.buildWalls();const st=S.tiles.get(c.k);
 S.pl.x=st.px;S.pl.z=st.pz;S.pl.y=0;S.pl.ground=true;S.pl.vy=0;T.update(1/60);
 if(f<5){ok(S.floor===f+1&&S.tiles.size===1&&S.items.length===0,'stairwell climbs to floor '+S.floor+' ('+['','B5','B4','B3','B2','B1'][S.floor]+') with a fresh board');for(let i=0;i<200;i++)T.update(1/60);ok(S.pl.ground&&S.pl.y>-1,'  lands on the new floor');T.render(16)}
 else ok(S.won&&S.mode==='over','climbing out of B1 reaches the surface and ends the run as a win')}
ok(T.FOG[0]>fog0[0]&&T.CLR===1,'fog lifts and clarity rises with height');
// per-floor mix
T.start('tinker');S=T.S;S.time=300;const cnt=f=>{S.floor=f;S.en=[];const c={};for(let i=0;i<400;i++){T.spawn();const e=S.en.pop();if(e)c[e.k]=(c[e.k]||0)+1}return c};
const c1=cnt(1),c3=cnt(3);console.log('     B5 mix',JSON.stringify(c1),'| B3 mix',JSON.stringify(c3));ok(!c1.warden&&c3.warden>0,'floors spawn different static (wardens only from B3)');
console.log(fails?fails+' failed':'all passed');process.exit(fails?1:0);
