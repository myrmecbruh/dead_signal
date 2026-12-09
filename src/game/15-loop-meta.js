let last=performance.now(),fr=0;
/* Adaptive quality ladder. When the game drops under ~57 fps (or a frame's script work passes 12 ms) Q steps up, one level per 0.5 s; after 3 s of headroom it steps back down.
   Q1-2: static updates/redraws every 2nd/3rd frame (sparser at 3+). Q2: particle cap 300. Q3: static every 4th frame, 4 lights, draw distance 60.
   Q4-5: render resolution drops one/two pixel-size steps, death bursts halved. Enemies are meant to look like bad TV, so they degrade first. */
const FRZ=['lvl','shop','pause','intro'],QEK=[1,2,3,4,4,4];let Q=0,EK=1,FRN=0,PFT=16.7,PWT=0,PCT=0,PHOLD=0;
function setQ(q){const p0=Math.min(4,PIX+Math.max(0,Q-3));Q=q;EK=QEK[q];if(S)S.qMax=Math.max(S.qMax||0,q);if(Math.min(4,PIX+Math.max(0,Q-3))!==p0)resize()}
function perfCtl(rd,wt){if(rd>.25||!S||S.mode!=='play')return;PFT+=(rd*1000-PFT)*.05;PWT+=(wt-PWT)*.05;if((PCT+=rd)<.5)return;PCT=0;const fps=1000/PFT;S.fpsMin=Math.min(S.fpsMin,fps);
 if((fps<57||PWT>12)&&Q<5){setQ(Q+1);PHOLD=0}else if(fps>=58.5&&PWT<6&&Q>0){if((PHOLD+=.5)>=3){setQ(Q-1);PHOLD=0}}else PHOLD=0}
function loop(now){const rd=(now-last)/1000;debugHUD(rd);let dt=Math.min(.05,rd);last=now;const w0=performance.now();if(S&&S.slow>0){S.slow-=dt;dt*=.35}
 const frz=!!S&&FRZ.includes(S.mode);// menus over the game: draw one frame, then hold it still so the player can read calmly
 if(S&&gl){if(S.mode==='demo'){S.time+=dt;for(const e of S.en)e.ph+=dt;render(now)}else if(frz&&S.frz){}else{update(dt);render(now);if(S.mode!=='over')hud();if(frz){S.frz=1;try{const dc=$('dmgc');dc.getContext('2d').clearRect(0,0,dc.width,dc.height)}catch(e){}}}if(S&&!frz)S.frz=0}
 perfCtl(rd,performance.now()-w0);
 if(fr%6===0)ambUpdate();if((fr++&1)===0&&!(S&&S.frz))noise();$('noise').style.opacity=S?(.06*(1-.75*CLR)+S.hurtT*.4+S.static*1.6):.12;requestAnimationFrame(loop)}
let META={tapes:0,total:0,unl:{}};try{META=Object.assign(META,JSON.parse(localStorage.getItem('dc_meta')||'{}'))}catch(e){}
const saveMeta=()=>{try{localStorage.setItem('dc_meta',JSON.stringify(META))}catch(e){}};
const ARCH=[['hp','Reinforced set','+20 max signal at start',12],['scrap','Spare parts','Start each run with 12 scrap',8],['rank','Clear reception','Plates you are offered are more often upgraded (+1 or +2)',15],['dash','Quick cut','Dash recharges 25% faster',10]];
const TAPES=[[10,'Tape 1: "If you can hear this, the set is still warm."'],[25,'Tape 2: "Channel thirteen went dark in March. Nobody turned it off."'],[50,'Tape 3: "They said the floor was only a picture of a floor."'],
 [80,'Tape 4: "Every plate you lay down is a memory you agreed to keep."'],[120,'Tape 5: "The test signal is not a test."'],[200,'Tape 6: "Stay tuned."'],[300,'Tape 7: "The rails were never there to keep you in."'],[450,'Tape 8: "When the picture comes back, it will be yours."']];
const MODS=[['clear','Clear night','Fewer static. Reels ×0.6',1.4,.7,.6],['none','Standard','',1,1,1],['heavy','Heavy static','More static and bigger breaches. Reels ×1.6',.67,1.5,1.6]];/* easiest to hardest */let MOD='none';try{MOD=localStorage.getItem('dc_mod')||'none'}catch(e){}
const RND0=Math.random;let DAILY=false;try{DAILY=localStorage.getItem('dc_daily')==='1'}catch(e){}
const today=()=>new Date().toISOString().slice(0,10);
function seedRNG(str){let h=1779033703^str.length;for(let i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19}let a=h>>>0;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function drawMods(){let db=0;try{db=+localStorage.getItem('dc_daily_'+today())||0}catch(e){}
 $('mods').innerHTML='Run: '+MODS.map(([k,n,d])=>`<button class="ab" data-m="${k}" title="${d}" style="${k===MOD?'background:#5ce1e6':''}">${n}</button>`).join(' ')+` <button class="ab" id="dly" style="${DAILY?'background:#f2d24b':''}" title="Same layouts and offers for everyone today">Daily seed ${today()}</button>`+(DAILY&&db?` best today ${fmt(db)}`:'')+(MOD!=='none'?' <span>'+MODS.find(m=>m[0]===MOD)[2]+'</span>':'');
 $('mods').querySelectorAll('.ab[data-m]').forEach(b=>b.onclick=()=>{MOD=b.dataset.m;try{localStorage.setItem('dc_mod',MOD)}catch(_){}drawMods()});$('dly').onclick=()=>{DAILY=!DAILY;try{localStorage.setItem('dc_daily',DAILY?'1':'0')}catch(_){}drawMods()}}
/* run log: every finished run is saved on this device (last 60) for later analysis; Download / Copy on the title screen */
function runLog(){try{return JSON.parse(localStorage.getItem('dc_runs')||'[]')}catch(e){return[]}}
function buildRun(){const C=CHARS[S.char];return{v:myVer(),at:new Date().toISOString(),char:S.char,mod:S.modN,daily:!!S.daily,held:+S.time.toFixed(1),kills:S.kills,tune:S.lvl,
 plates:[...S.tiles.values()].filter(t=>t.t!=='core').map(t=>t.t+(t.rk?'+'+t.rk:'')),weapons:S.weapons.slice(),picks:S.picks,skills:Object.entries(C.sk).filter(([l])=>S.lvl>=+l).map(([,v])=>v[0]),
 floor:S.won?'surface':FLOORS[S.floor].code,won:!!S.won,builds:S.items.map(i=>i.k),bosses:S.bossN,bossKills:S.bossKills,cause:S.lastHit,dmgBy:Object.fromEntries(Object.entries(S.dmgBy).map(([k,v])=>[k,Math.round(v)])),scrapIn:S.scrapIn,scrapOut:S.scrapOut,degaussers:S.nThrown,revives:S.revUsed,
 perf:{fpsMin:S.fpsMin===999?null:Math.round(S.fpsMin),qMax:S.qMax},device:{w:innerWidth,h:innerHeight,touch:TOUCH,pix:PIX},timelineCols:['t','static','kills','tune','hp','fps','quality'],timeline:S.hist,inProgress:S.mode!=='over'};
 }
function saveRun(){try{const r=buildRun(),L=runLog();L.push(r);while(L.length>60)L.shift();localStorage.setItem('dc_runs',JSON.stringify(L))}catch(e){}}
function drawRunLog(){const n=runLog().length;$('runlog').innerHTML=n?`Run log: ${n} run${n>1?'s':''} saved on this device · <button class="ab" id="rlD">Download</button> <button class="ab" id="rlC">Copy</button>`:'';if(!n)return;
 $('rlD').onclick=()=>{try{const b=new Blob([JSON.stringify(runLog(),null,1)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='dead-signal-runs.json';document.body.appendChild(a);a.click();a.remove()}catch(e){}};
 $('rlC').onclick=()=>{try{navigator.clipboard.writeText(JSON.stringify(runLog())).then(()=>$('rlC').textContent='Copied',()=>$('rlC').textContent='Copy blocked')}catch(e){$('rlC').textContent='Copy blocked'}}}
function drawArch(){drawRunLog();const got=TAPES.filter(t=>META.total>=t[0]),nx=TAPES.find(t=>META.total<t[0]);
 $('arch').innerHTML=`<b style="color:#f2d24b;font-weight:400">${META.tapes} tape reels</b> to spend on permanent upgrades. Every run earns reels: 1 per 30 s held, 1 per 50 static cleared, 5 per boss (×1.6 on Heavy static, ×0.6 on Clear night).<div class="ups">${ARCH.map(([k,n,d,c])=>META.unl[k]?`<div class="up got"><b>${n}</b><small>Owned ✓</small><span>${d}</span></div>`:`<button class="up" data-k="${k}" ${META.tapes<c?'disabled':''}><b>${n}</b><small>${c} reels${META.tapes<c?' · need '+(c-META.tapes)+' more':''}</small><span>${d}</span></button>`).join('')}</div>`+
  (got.length?`<div style="margin-top:8px;color:#cfc8bb">${got[got.length-1][1]}</div>`:'')+(nx?`<div>Next recovered tape at ${nx[0]} reels earned (${META.total} so far).</div>`:'');
 $('arch').querySelectorAll('button.up').forEach(b=>b.onclick=()=>{const a=ARCH.find(x=>x[0]===b.dataset.k);if(META.tapes>=a[3]){META.tapes-=a[3];META.unl[a[0]]=1;saveMeta();drawArch()}})}
function demo(){Math.random=RND0;reset('lineman');applyFloor();S.mode='demo';buildWalls();const ty=POOL.concat(['tower']);
 for(let n=0;n<40&&S.tiles.size<9;n++){const cs=cands(),c=cs[Math.random()*cs.length|0],id=ty[Math.random()*ty.length|0];let L=genLayout(id),ok=false;for(let q=0;q<4&&!ok;q++){if(validPlace(c,L))ok=true;else L=rotL(L)}
  if(!ok)continue;const tl={t:id,L,rk:Math.random()*3|0,born:-9,cd:0,aim:0};S.tiles.set(c.k,tl);for(const i of L.cn){const[wx,wz]=cellW(c.x,c.z,i);S.cans.push({x:wx,z:wz})}buildWalls()}
 const ks=[...S.cells.keys()];for(let i=0;i<14;i++){const[X,Z]=ks[Math.random()*ks.length|0].split(',').map(Number),k=Math.random()<.2?'husk':Math.random()<.2?'split':'mite';S.en.push(mk(k,X*CS+rnd(-1,1),EN[k].r*.75,Z*CS+rnd(-1,1)))}
 for(let i=0;i<3;i++)S.en.push(mk('spit',rnd(-20,20),rnd(3,7),rnd(-20,20)))}
