function rollRank(id){if(!RANKED.includes(id))return 0;const b=S.rankB+S.lvl*.01,r=Math.random();return Math.max(r<.08+b?2:r<.4+b?1:0,S.minRank)}
function bossReward(){const rp=Object.keys(PERKS).filter(k=>PERKS[k].rare&&PERKS[k].ok()).sort(()=>Math.random()-.5).slice(0,3);if(!rp.length)return;S.mode='lvl';mdown=false;unlock();
 S.opts=rp.map(id=>({kind:'perk',id}));tone(440,.4,'triangle',.07,1.5);showCards(true);$('lvl').querySelector('h2').textContent='Signal recovered · choose a rare part'}
function levelUp(){$('lvl').querySelector('h2').textContent='Tuned deeper';S.lvl++;S.xp-=S.need;const sk=CHARS[S.char].sk[S.lvl];if(sk){sk[1]();toast(CHARS[S.char].name+' · '+sk[0])}S.need=Math.round(S.need*1.28+3);S.mode='lvl';mdown=false;unlock();
 [330,415,495,660].forEach((f0,i)=>setTimeout(()=>{tone(f0,.25,'triangle',.06);tone(f0*2,.15,'sine',.02)},i*80));
 const tk=POOL.slice().sort(()=>Math.random()-.5).slice(0,2);if(Math.random()<.12)tk[1]=['tower','van','organ'][Math.random()*3|0];if(S.stairOK&&![...S.tiles.values()].some(q=>q.t==='stair'))tk[1]='stair';
 const pk=Object.keys(PERKS).filter(k=>!PERKS[k].rare&&PERKS[k].ok()).sort(()=>Math.random()-.5);
 const weap=pk.find(k=>k==='pistol')||pk.find(k=>k==='scatter'||k==='rifle');const pick=((S.lvl===2||S.lvl%3===0)&&weap)?weap:pk[0];
 S.opts=[...tk.map(id=>({kind:'tile',id,rk:rollRank(id),L:genLayout(id)})),{kind:'perk',id:pick}].sort(()=>Math.random()-.5);
 showCards(true)}
function showCards(wait){const opts=S.opts;$('cards').innerHTML=opts.map((o,i)=>{const d=o.kind==='tile'?TILES[o.id]:PERKS[o.id];const sw=o.kind==='tile'?TILES[o.id].ac:[.91,.89,.84];
  const dg=o.kind!=='tile'?'':miniL(o.L,TILES[o.id].ac),rk=o.kind==='tile'&&RANKED.includes(o.id)?` · <span style="color:${o.rk?'#f2d24b':'inherit'}">+${o.rk}</span>`:'';
  return`<button class="pick" data-i="${i}">${dg}<div class="sw" style="background:rgb(${sw.map(v=>Math.round(v*255)).join(',')})"></div><small>${d.tag}${rk}</small><b>${d.name}</b><span>${d.desc}</span></button>`}).join('');
 $('cards').querySelectorAll('.pick').forEach(b=>b.onclick=()=>choose(opts[+b.dataset.i]));
 $('cards').classList.toggle('wait',wait);$('lvl').classList.remove('hidden');if(wait)setTimeout(()=>$('cards').classList.remove('wait'),900)}
function miniL(L,ac){const W=new Set(L.wl.map(([a,b])=>ek(a,b)));let h='<div class="wp" style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px;border:0;width:44px;height:44px">';
 for(let i=0;i<9;i++){const[r,c]=rc(i),bR=c<2&&W.has(ek([r,c],[r,c+1])),bB=r<2&&W.has(ek([r,c],[r+1,c]));
  const sh=[];if(i===L.pc&&!L.g[i])sh.push('inset 0 0 0 2px #fff');for(const[j,dx,dz]of L.en||[])if(j===i)sh.push(`inset ${-dx*4}px ${-dz*4}px 0 #ff3d6e`);
  h+=`<i style="display:block;background:${L.g[i]?'#1a1426':'rgb('+ac.map(v=>v*215|0)+')'};${sh.length?'box-shadow:'+sh.join(',')+';':''}${bR?'border-right:3px solid #ff6a3d;':''}${bB?'border-bottom:3px solid #ff6a3d;':''}"></i>`}return h+'</div>'}
function back(){if(S.mode!=='place')return;S.mode='lvl';S.placing=null;S.sel=null;$('hint').classList.add('hidden');showCards(false);tone(300,.08,'triangle',.04)}
function choose(o){if($('cards').classList.contains('wait'))return;S.picks.push([S.time|0,o.kind,o.id,o.rk||0]);S.placeAt=performance.now()+400;$('lvl').classList.add('hidden');if(o.kind==='tile'){S.mode='place';S.placing=o.id;let L=o.L,tr=0;while(!validAny(L)&&tr++<30)L=genLayout(o.id);o.L=L;S.L=L;S.rk=o.rk||0;S.static=.35;S.sel=null;$('hint').classList.remove('hidden')}else{PERKS[o.id].go();S.mode='play';lock()}}
function comboMsg(tl){const m=[];for(const[a,b,txt]of COMBOS){if((tl.t===a&&adjHas(tl,b))||(tl.t===b&&adjHas(tl,a)))m.push(txt)}return m}
function place(){const c=S.sel,id=S.placing;if(!c||!S.L)return false;if(!validPlace(c,S.L)){toast('That would cut off part of the floor. Rotate (R) or pick another slot.');tone(120,.2,'square',.05);return false}
 const tl={t:id,L:S.L,rk:S.rk||0,born:S.time,cd:0,aim:0};if(id==='vend')tl.stock=stockFor(tl);if(id==='tower'){S.pl.max+=20;S.pl.hp+=20}
 S.tiles.set(c.k,tl);if(S.seen)S.seen.add(id);for(let i=0;i<9;i++)if(!S.L.g[i]){const[wx,wz]=cellW(c.x,c.z,i);S.dust.push({x:wx,z:wz,t:.45+i*.07})}for(const i of S.L.cn){const[wx,wz]=cellW(c.x,c.z,i);S.cans.push({x:wx+rnd(-1.2,1.2),z:wz+rnd(-1.2,1.2)})}S.L=null;
 buildWalls();S.static=.3;burst(c.x*T,.3,c.z*T,TILES[S.placing].ac,26,7);
 tone(200,.4,'sine',.08,2.5);hiss(.3,.08,1200);const cm=comboMsg(S.tiles.get(c.k));if(cm.length){toast('Combo · '+cm[0]);tone(660,.3,'triangle',.06,1.5)}if(id==='rack')S.brT=Math.min(S.brT,2);S.mode='play';S.placing=null;S.sel=null;$('hint').classList.add('hidden');return true}
function over(){S.mode='over';saveRun();checkUpdate();S.dmgI=[];try{const dc=$('dmgc');dc.getContext('2d').clearRect(0,0,dc.width,dc.height)}catch(e){}unlock();mdown=false;if(TOUCH){$('tc').classList.add('hidden');$('pc').classList.add('hidden')}JOY=[0,0];AJ=[0,0];if(S.daily){try{const k='dc_daily_'+today(),b=+localStorage.getItem(k)||0;if(S.time>b)localStorage.setItem(k,String(S.time))}catch(e){}drawMods()}const tp=Math.round((Math.floor(S.time/30)+Math.floor(S.kills/50)+S.bossN*5)*(S.modR||1));META.tapes+=tp;META.total+=tp;saveMeta();drawArch();let best=0;try{best=+localStorage.getItem('dc_best')||0;if(S.time>best){best=S.time;localStorage.setItem('dc_best',String(S.time))}}catch(e){}
 $('over').querySelector('h2').textContent=S.won?'You reached the surface':'Channel lost';$('ost').innerHTML=[['Held',fmt(S.time)],['Cleared',S.kills],['Tune',S.lvl],['Plates',S.tiles.size],['Scrap',S.coins],['As',CHARS[S.char].name],['Floor',S.won?'Surface':FLOORS[S.floor].code],['Reels',tp],['Best',fmt(Math.max(best,S.time))]].map(([a,b])=>`<div><b>${b}</b>${a}</div>`).join('');
 $('share').textContent=`Dead Signal Wyatt v63 · ${CHARS[S.char].name} · held ${fmt(S.time)} · cleared ${S.kills} · tune ${S.lvl} · ${S.tiles.size} plates`+(S.modN&&S.modN!=='Standard'?' · '+S.modN:'')+(S.daily?' · daily '+today():'');$('copy').textContent='Copy summary';
 $('cut').classList.remove('go');void $('cut').offsetWidth;$('cut').classList.add('go');
 {const h=S.hist.concat([[S.time,S.en.length,S.kills,S.lvl]]),mt=Math.max(1,S.time),mk2=Math.max(1,S.kills),X=v=>(v/mt*580+10).toFixed(1);
  $('graph').innerHTML=`<line x1="10" y1="110" x2="590" y2="110" stroke="#8a8199" stroke-width="1"/><polyline fill="none" stroke="#ff3d6e" stroke-width="2" points="${h.map(q=>X(q[0])+','+(110-q[1]/85*100).toFixed(1)).join(' ')}"/><polyline fill="none" stroke="#5ce1e6" stroke-width="2" points="${h.map(q=>X(q[0])+','+(110-q[2]/mk2*100).toFixed(1)).join(' ')}"/><text x="14" y="16" fill="#ff3d6e" font-size="14" font-family="VT323,monospace">static on the plates</text><text x="200" y="16" fill="#5ce1e6" font-size="14" font-family="VT323,monospace">cleared</text>`}
 $('over').classList.remove('hidden');tone(220,1.2,'sawtooth',.08,.2);hiss(1.2,.2,800)}
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
