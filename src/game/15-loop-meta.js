let last=performance.now(),fr=0;
/* Adaptive enemy framerate: if the game drops under ~57 fps (or a frame's JS work goes over 12 ms), enemies update and redraw every EK frames (1-4);
   at EK>=3 their static is also sparser. It steps back down after 3 s of headroom. Enemies are meant to look like bad TV, so choppy is fine. */
const FRZ=['lvl','shop','pause','intro'];let EK=1,FRN=0,PFT=16.7,PWT=0,PCT=0,PHOLD=0;
function perfCtl(rd,wt){if(rd>.25||!S||S.mode!=='play')return;PFT+=(rd*1000-PFT)*.05;PWT+=(wt-PWT)*.05;if((PCT+=rd)<.5)return;PCT=0;const fps=1000/PFT;
 if((fps<57||PWT>12)&&EK<4){EK++;PHOLD=0}else if(fps>=58.5&&PWT<6&&EK>1){if((PHOLD+=.5)>=3){EK--;PHOLD=0}}else PHOLD=0}
function loop(now){const rd=(now-last)/1000;debugHUD(rd);let dt=Math.min(.05,rd);last=now;const w0=performance.now();if(S&&S.slow>0){S.slow-=dt;dt*=.35}
 const frz=!!S&&FRZ.includes(S.mode);// menus over the game: draw one frame, then hold it still so the player can read calmly
 if(S&&gl){if(S.mode==='demo'){S.time+=dt;for(const e of S.en)e.ph+=dt;render(now)}else if(frz&&S.frz){}else{update(dt);render(now);if(S.mode!=='over')hud();if(frz){S.frz=1;try{const dc=$('dmgc');dc.getContext('2d').clearRect(0,0,dc.width,dc.height)}catch(e){}}}if(S&&!frz)S.frz=0}
 perfCtl(rd,performance.now()-w0);
 if(fr%6===0)ambUpdate();if((fr++&1)===0&&!(S&&S.frz))noise();$('noise').style.opacity=S?(.06+S.hurtT*.4+S.static*1.6):.12;requestAnimationFrame(loop)}
let META={tapes:0,total:0,unl:{}};try{META=Object.assign(META,JSON.parse(localStorage.getItem('dc_meta')||'{}'))}catch(e){}
const saveMeta=()=>{try{localStorage.setItem('dc_meta',JSON.stringify(META))}catch(e){}};
const ARCH=[['hp','Reinforced set','+20 max signal at start',12],['scrap','Spare parts','Start each run with 12 scrap',8],['rank','Clear reception','Plates you are offered are more often upgraded (+1 or +2)',15],['dash','Quick cut','Dash recharges 25% faster',10]];
const TAPES=[[10,'Tape 1: "If you can hear this, the set is still warm."'],[25,'Tape 2: "Channel thirteen went dark in March. Nobody turned it off."'],[50,'Tape 3: "They said the floor was only a picture of a floor."'],
 [80,'Tape 4: "Every plate you lay down is a memory you agreed to keep."'],[120,'Tape 5: "The test signal is not a test."'],[200,'Tape 6: "Stay tuned."'],[300,'Tape 7: "The rails were never there to keep you in."'],[450,'Tape 8: "When the picture comes back, it will be yours."']];
const MODS=[['none','Standard','',1,1,1],['heavy','Heavy static','More static and bigger breaches. Reels ×1.6',.67,1.5,1.6],['clear','Clear night','Fewer static. Reels ×0.6',1.4,.7,.6]];let MOD='none';try{MOD=localStorage.getItem('dc_mod')||'none'}catch(e){}
const RND0=Math.random;let DAILY=false;try{DAILY=localStorage.getItem('dc_daily')==='1'}catch(e){}
const today=()=>new Date().toISOString().slice(0,10);
function seedRNG(str){let h=1779033703^str.length;for(let i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19}let a=h>>>0;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function drawMods(){let db=0;try{db=+localStorage.getItem('dc_daily_'+today())||0}catch(e){}
 $('mods').innerHTML='Run: '+MODS.map(([k,n,d])=>`<button class="ab" data-m="${k}" title="${d}" style="${k===MOD?'background:#5ce1e6':''}">${n}</button>`).join(' ')+` <button class="ab" id="dly" style="${DAILY?'background:#f2d24b':''}" title="Same layouts and offers for everyone today">Daily seed ${today()}</button>`+(DAILY&&db?` best today ${fmt(db)}`:'')+(MOD!=='none'?' <span>'+MODS.find(m=>m[0]===MOD)[2]+'</span>':'');
 $('mods').querySelectorAll('.ab[data-m]').forEach(b=>b.onclick=()=>{MOD=b.dataset.m;try{localStorage.setItem('dc_mod',MOD)}catch(_){}drawMods()});$('dly').onclick=()=>{DAILY=!DAILY;try{localStorage.setItem('dc_daily',DAILY?'1':'0')}catch(_){}drawMods()}}
function drawArch(){const got=TAPES.filter(t=>META.total>=t[0]),nx=TAPES.find(t=>META.total<t[0]);
 $('arch').innerHTML=`<b style="color:#f2d24b;font-weight:400">${META.tapes} tape reels</b> to spend on permanent upgrades. Every run earns reels: 1 per 30 s held, 1 per 50 static cleared, 5 per boss (×1.6 on Heavy static, ×0.6 on Clear night).<div class="ups">${ARCH.map(([k,n,d,c])=>META.unl[k]?`<div class="up got"><b>${n}</b><small>Owned ✓</small><span>${d}</span></div>`:`<button class="up" data-k="${k}" ${META.tapes<c?'disabled':''}><b>${n}</b><small>${c} reels${META.tapes<c?' · need '+(c-META.tapes)+' more':''}</small><span>${d}</span></button>`).join('')}</div>`+
  (got.length?`<div style="margin-top:8px;color:#cfc8bb">${got[got.length-1][1]}</div>`:'')+(nx?`<div>Next recovered tape at ${nx[0]} reels earned (${META.total} so far).</div>`:'');
 $('arch').querySelectorAll('button.up').forEach(b=>b.onclick=()=>{const a=ARCH.find(x=>x[0]===b.dataset.k);if(META.tapes>=a[3]){META.tapes-=a[3];META.unl[a[0]]=1;saveMeta();drawArch()}})}
function demo(){Math.random=RND0;reset('lineman');S.mode='demo';buildWalls();const ty=POOL.concat(['tower']);
 for(let n=0;n<40&&S.tiles.size<9;n++){const cs=cands(),c=cs[Math.random()*cs.length|0],id=ty[Math.random()*ty.length|0];let L=genLayout(id),ok=false;for(let q=0;q<4&&!ok;q++){if(validPlace(c,L))ok=true;else L=rotL(L)}
  if(!ok)continue;const tl={t:id,L,rk:Math.random()*3|0,born:-9,cd:0,aim:0};S.tiles.set(c.k,tl);for(const i of L.cn){const[wx,wz]=cellW(c.x,c.z,i);S.cans.push({x:wx,z:wz})}buildWalls()}
 const ks=[...S.cells.keys()];for(let i=0;i<14;i++){const[X,Z]=ks[Math.random()*ks.length|0].split(',').map(Number),k=Math.random()<.2?'husk':Math.random()<.2?'split':'mite';S.en.push(mk(k,X*CS+rnd(-1,1),EN[k].r*.75,Z*CS+rnd(-1,1)))}
 for(let i=0;i<3;i++)S.en.push(mk('spit',rnd(-20,20),rnd(3,7),rnd(-20,20)))}
