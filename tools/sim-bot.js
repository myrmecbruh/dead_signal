// Plays real runs (no god mode) with a simple "new player" bot and reports how long it survives.
// Usage: node tools/sim-bot.js index.html [runsPerCharacter=6] [skill=1]
// The bot aims at the nearest threat with sloppy, rate-limited turning (auto-fire does the shooting),
// backs off from melee static (Bruiser closes in), dashes when cornered, ignores shops,
// and picks level-up cards at random. Treat the numbers as relative, not as a human's survival time.
const fs=require('fs');const html=fs.readFileSync(process.argv[2],'utf8');const N=+(process.argv[3]||6),SK=+(process.argv[4]||1);
let js=html.match(/<script>([\s\S]*?)<\/script>/g).pop().replace(/^<script>|<\/script>$/g,'');
const DMG={};globalThis.__D=DMG;for(const[f,t]of[["if(inR){hurt(d.dmg,","if(inR){__TG='bite:'+e.k;hurt(d.dmg,"],["s.life=0;hurt(s.dm||10,","s.life=0;__TG=s.b?'boss shot':'spit shot';hurt(s.dm||10,"],["S.spkCd=.8;hurt(10)","S.spkCd=.8;__TG='spike plate';hurt(10)"],["hurt(20,1)","__TG='fall';hurt(20,1)"],["<5)hurt(20,","<5){__TG='canister';hurt(20,0,c.x,c.z)}else if(0)hurt(20,"],["function hurt(n,fall,sx,sz){","function hurt(n,fall,sx,sz){const tag=globalThis.__TG;globalThis.__TG=null;if(S.inv<=0||fall)DMG[tag||'other']=(DMG[tag||'other']||0)+n;"],["S.shots.push({x:e.x,y:e.y,z:e.z,vx:Math.cos(a)*11","S.shots.push({b:1,x:e.x,y:e.y,z:e.z,vx:Math.cos(a)*11"],["S.shots.push({x:e.x,y:e.y,z:e.z,vx:v[0]*18","S.shots.push({b:1,x:e.x,y:e.y,z:e.z,vx:v[0]*18"]]){if(!js.includes(f))console.log('MISSING',f);js=js.split(f).join(t)}
js=js.replace(/\}\s*$/,'globalThis.__T={get S(){return S},get K(){return K},EN,start,update,choose,place,floorAt};}');
const noop=()=>{};const P=()=>new Proxy(function(){},{get:(t,k)=>typeof k==='string'&&/^[A-Z_0-9]+$/.test(k)?1:k==='createImageData'?(()=>({data:new Uint8ClampedArray(160*90*4)})):(k==='getAttribLocation'?()=>0:P()),apply:()=>P()});
const els={};function el(id){return els[id]||(els[id]={id,style:{},classList:{_s:new Set(),add(c){this._s.add(c)},remove(c){this._s.delete(c)},toggle(c,v){v?this._s.add(c):this._s.delete(c)},contains(c){return this._s.has(c)}},textContent:'',innerHTML:'',disabled:false,checked:false,firstChild:{textContent:''},querySelectorAll:()=>[],querySelector:()=>({focus:noop,textContent:''}),getContext:()=>P(),requestPointerLock:()=>Promise.resolve(),addEventListener:noop,insertAdjacentHTML:noop,getBoundingClientRect:()=>({left:0,top:0,width:150,height:150}),offsetWidth:150})}
globalThis.document={getElementById:el,addEventListener:noop,exitPointerLock:noop,pointerLockElement:null};
globalThis.addEventListener=noop;globalThis.innerWidth=1280;globalThis.innerHeight=720;
globalThis.requestAnimationFrame=noop;globalThis.localStorage={getItem:k=>k.startsWith('dc_seen_')?'1':null,setItem:noop};globalThis.performance={now:()=>Date.now()};globalThis.setTimeout=f=>f();
eval(js);const T=globalThis.__T;
const DT=1/45,CAP=20*60,res={};
for(const ch of ['lineman','tinker','bruiser']){res[ch]=[];
 for(let run=0;run<N;run++){T.start(ch);let S=T.S,noise=0,tgt=null,tT=0;
  for(let f=0;S.time<CAP;f++){
   if(S.mode==='lvl'){el('cards').classList.remove('wait');T.choose(S.opts[Math.random()*S.opts.length|0]);continue}
   if(S.mode==='place'){T.update(0);const cs=S.cands.slice().sort(()=>Math.random()-.5);let ok=false;for(const c of cs){S.sel=c;S.placeAt=0;for(let r=0;r<4&&!ok;r++){if(T.place())ok=true;else S.L=require('vm')&&S.L&&rot(S.L)}if(ok)break}if(!ok)S.mode='play';continue}
   if(S.mode==='shop'||S.mode==='pause'){S.mode='play'}
   if(S.mode==='over')break;
   if(S.weapons.length>1&&S.wi===0)S.wi=1;const p=S.pl,K=T.K,melee=S.weapons[S.wi]==='blade',ey=p.y+1.6;
   if(S.weapons.length>1&&S.wi===0)S.wi=1;
   // retarget every 0.4s: nearest static that is up on the plates or climbing near the top
   if((tT-=DT)<=0||!tgt||tgt.dead){tT=.4;tgt=null;let bd=40,near=S.en.some(e=>!e.dead&&!e.climb&&e.y>-1&&Math.hypot(e.x-p.x,e.z-p.z)<4);for(const e of S.en){if(e.dead||e.y<-3)continue;const d=Math.hypot(e.x-p.x,e.z-p.z)*((e.k==='spit'||e.k==='boss'||e.k==='anchor')&&!near&&!melee?.3:1);if(d<bd){bd=d;tgt=e}}}
   noise+=(Math.random()-.5)*.08;noise*=.97;
   if(tgt){const dx=tgt.x-p.x,dz=tgt.z-p.z,h=Math.hypot(dx,dz)||1,wy=Math.atan2(-dx,-dz)+noise/SK,wp=Math.atan2(tgt.y-ey,h)+noise*.5/SK;
    let dy=wy-S.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));const mr=4.5*SK*DT;S.yaw+=Math.max(-mr,Math.min(mr,dy));S.pitch+=Math.max(-mr,Math.min(mr,wp-S.pitch))}
   // movement: away from close static (towards it for the Breaker), towards floor under foot
   let vx=0,vz=0,close=0;for(const e of S.en){if(e.dead||e.climb||e.y<-1)continue;const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz)||1;if(d<2)close++;if(d<7){const w=1/(d*d);vx+=dx/d*w;vz+=dz/d*w}}
   // sidestep incoming shots (perpendicular to their path), like a player strafing
   for(const q of S.shots){const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz)||1,sp=Math.hypot(q.vx,q.vz)||1;if(d>8||(q.vx*dx+q.vz*dz)/(sp*d)<.7)continue;const side=(q.vx*dz-q.vz*dx)>0?1:-1;vx+=-q.vz/sp*side*.25*SK;vz+=q.vx/sp*side*.25*SK}
   if(melee&&tgt&&!tgt.climb){const dx=tgt.x-p.x,dz=tgt.z-p.z,d=Math.hypot(dx,dz)||1;if(d>2.2){vx+=dx/d*.3;vz+=dz/d*.3}}
   const ahead=T.floorAt(p.x+vx*4,p.z+vz*4);if(!ahead){const ox=0-p.x,oz=0-p.z,od=Math.hypot(ox,oz)||1;vx=ox/od*.2;vz=oz/od*.2}
   const sy=Math.sin(S.yaw),cy=Math.cos(S.yaw),l=Math.hypot(vx,vz);
   K.KeyW=K.KeyS=K.KeyA=K.KeyD=false;if(l>.02){const fw=-(vx*sy+vz*cy)/l,rt=(vx*cy-vz*sy)/l;if(fw>.35)K.KeyW=true;if(fw<-.35)K.KeyS=true;if(rt>.35)K.KeyD=true;if(rt<-.35)K.KeyA=true}
   K.KeyE=close>=2&&S.dashCd<=0;
   if(f%90===0&&S.weapons.length>1&&!melee&&Math.random()<.1)S.wi=(S.wi+1)%S.weapons.length;
   try{T.update(DT)}catch(e){console.log('ERR',e.stack.split('\n').slice(0,3).join(' | '));process.exit(1)}
  }
  res[ch].push(S.time);if(process.env.V)console.log(ch,'t',S.time.toFixed(0),'kills',S.kills,'lvl',S.lvl,'plates',S.tiles.size,'static',S.en.length,'weapons',S.weapons.join('/'),'boss',S.boss&&!S.boss.dead?(S.boss.k+' hp '+(S.boss.hp/S.boss.max*100|0)+'%'):'-','hp',S.pl.max,'floaters',S.en.filter(e=>e.k==='spit').length);
 }}
function rot(L){const rc=i=>[i/3|0,i%3],ri=(r,c)=>r*3+c,r1=([r,c])=>[c,2-r];const g=Array(9);for(let i=0;i<9;i++)g[ri(...r1(rc(i)))]=L.g[i];return{g,wl:L.wl.map(([a,b])=>[r1(a),r1(b)]),pc:ri(...r1(rc(L.pc))),cn:L.cn.map(i=>ri(...r1(rc(i))))}}
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'),med=a=>{const b=a.slice().sort((x,y)=>x-y);return b[b.length>>1]};let all=[];
for(const[ch,a]of Object.entries(res)){all=all.concat(a);console.log(ch.padEnd(8),'median',fmt(med(a)),' runs',a.map(fmt).join(' '))}
console.log('ALL     median',fmt(med(all)));if(process.env.V){const tot=Object.values(DMG).reduce((a,b)=>a+b,0);console.log('damage taken:',Object.entries(DMG).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+(v/tot*100).toFixed(0)+'%').join(', '))}
