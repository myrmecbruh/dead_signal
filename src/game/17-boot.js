function start(ch){lockLand();audio();ambInit();Math.random=RND0;if(DAILY)seedRNG('dc-'+today()+'-'+(ch||'lineman'));reset(ch||'lineman');applyFloor();S.daily=DAILY;if(META.unl.hp){S.pl.max+=20;S.pl.hp+=20}if(META.unl.scrap)S.coins+=12;if(META.unl.rank)S.rankB+=.08;S.dashMul=META.unl.dash?.75:1;{const m=MODS.find(q=>q[0]===MOD)||MODS[0];S.modS=m[3];S.modB=m[4];S.modR=m[5];S.modN=m[1]}S.seen=new Set(['core']);S.tips=META.total<40?[[1.5,TOUCH?'Left stick moves · drag on the right to look · weapons fire on their own':'WASD to move · click to swing · E to dash'],[9,'Crawlers climb the edges. Hit them as they pull over the rail.'],[20,'Grab cyan shards to tune deeper and lay new plates.'],[34,'Gold scrap buys gear at Swap Booths.'],[48,'A red-glowing edge is a breach: a group is coming.'],[62,'Esc pauses and lists your combos and skills.'],[78,'Calm breaks between waves are the time to rebuild.'],[95,'Plates side by side can combo. Check the pause screen.']]:[];buildWalls();['title','over','paused','lvl'].forEach(i=>$(i).classList.add('hidden'));$('hud').style.display='block';$('hint').classList.add('hidden');lock()}
for(const[id,key,get,set]of[['sAA','dc_aa',()=>AUTOAIM,v=>AUTOAIM=v],['sAuto','dc_autof',()=>AUTOF,v=>AUTOF=v],['sShk','dc_lowshk',()=>LOWSHK,v=>LOWSHK=v],['sCB','dc_cb',()=>CB,v=>CB=v],['sCRT','dc_crt',()=>CRT,v=>{CRT=v;document.body.classList.toggle('crt',v)}],['sBatch','dc_batch',()=>BATCH,v=>{BATCH=v;if(S)S.bsig=null}]]){$(id).checked=get();$(id).onchange=e=>{set(e.target.checked);try{localStorage.setItem(key,e.target.checked?'1':'0')}catch(_){}}}
const FS_OK=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled),isFS=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function fsLabel(){for(const id of['fsP','fsT'])$(id).textContent=isFS()?'Exit fullscreen':'Fullscreen';$('bFS').textContent=isFS()?'EXIT FS':'FULL'}
function toggleFS(){const d=document,el=d.documentElement;try{const r=isFS()?(d.exitFullscreen||d.webkitExitFullscreen).call(d):(el.requestFullscreen||el.webkitRequestFullscreen).call(el,{navigationUI:'hide'});if(r&&r.then)r.then(lockLand,()=>{})}catch(e){}}
/* phones play in landscape: lock where the browser allows it (Android, in fullscreen); elsewhere a rotate prompt covers portrait and the game pauses */
function lockLand(){try{const o=screen.orientation;if(o&&o.lock){const q=o.lock('landscape');if(q&&q.catch)q.catch(()=>{})}}catch(e){}}
if(document.querySelectorAll)document.querySelectorAll('.fsb').forEach(b=>{if(!FS_OK)b.style.display='none'});$('fsP').onclick=toggleFS;$('fsT').onclick=toggleFS;
if(!FS_OK&&typeof navigator!=='undefined'&&/iPhone|iPad|iPod/.test(navigator.userAgent||'')&&!navigator.standalone){const b=$('fsT');b.style.display='';b.disabled=true;b.textContent='Fullscreen on iPhone: Share → Add to Home Screen';b.onclick=null}
document.addEventListener('fullscreenchange',fsLabel);document.addEventListener('webkitfullscreenchange',fsLabel);
$('biok').onclick=closeIntro;
/* pause menu: copy the current run's stats without ending it; end the run (tap twice) so it is saved to the run log */
$('cpyRun').onclick=()=>{if(!S)return;const t=JSON.stringify(buildRun()),box=$('runTxt'),fb=()=>{box.hidden=false;box.value=t;box.focus();box.select();$('cpyRun').textContent='Select and copy the text below'};
 try{navigator.clipboard.writeText(t).then(()=>{$('cpyRun').textContent='Copied'},fb)}catch(e){fb()}};
let endArm=0;$('endRun').onclick=()=>{if(!S)return;if(performance.now()-endArm>3000){endArm=performance.now();$('endRun').textContent='Tap again to end the run';setTimeout(()=>{$('endRun').textContent='End run'},3000);return}
 endArm=0;$('endRun').textContent='End run';$('paused').classList.add('hidden');$('runTxt').hidden=true;$('cpyRun').textContent='Copy run so far';S.lastHit='ended by player';S.mode='play';over()};
$('sDbg').checked=DBG;$('dbg').classList.toggle('hidden',!DBG);$('sDbg').onchange=e=>setDbg(e.target.checked);
$('sDN').checked=DN;$('sDN').onchange=e=>{DN=e.target.checked;try{localStorage.setItem('dc_dn',DN?'1':'0')}catch(_){}};
$('sSens').value=SENS;$('sVol').value=VOL;$('sPix').value=PIX;
$('sSens').oninput=e=>{SENS=+e.target.value;try{localStorage.setItem('dc_sens',SENS)}catch(_){}};
$('sVol').oninput=e=>{VOL=+e.target.value;if(MG)MG.gain.value=VOL;try{localStorage.setItem('dc_vol',VOL)}catch(_){}};
$('sMus').value=MVOL;$('sMus').oninput=e=>{MVOL=+e.target.value;try{localStorage.setItem('dc_mvol',MVOL)}catch(_){}};
$('sPix').oninput=e=>{PIX=+e.target.value;try{localStorage.setItem('dc_pix',PIX)}catch(_){}resize()};
$('copy').onclick=()=>{try{const pr=navigator.clipboard.writeText($('share').textContent);if(pr&&pr.then)pr.then(()=>$('copy').textContent='Copied',()=>$('copy').textContent='Select the text to copy');else $('copy').textContent='Copied'}catch(e){$('copy').textContent='Select the text to copy'}};
$('back').onclick=back;$('again').onclick=()=>start(S.char);$('reroll').onclick=()=>{if(S.coins<6)return;S.coins-=6;S.shopT.stock=stockFor(S.shopT);renderShop()};$('leave').onclick=closeShop;
$('chg').onclick=()=>{checkUpdate();$('over').classList.add('hidden');$('hud').style.display='none';$('title').classList.remove('hidden');demo()};
$('chars').innerHTML=Object.entries(CHARS).map(([k,c])=>`<button class="pick" data-c="${k}"><small>${c.tag} · ${c.hp} signal</small><b>${c.name}</b><span>${c.desc}</span></button>`).join('');
$('chars').querySelectorAll('.pick').forEach(b=>b.onclick=()=>start(b.dataset.c));
try{const b=+localStorage.getItem('dc_best');if(b)$('best').textContent='Best hold: '+fmt(b)+'.'}catch(e){}
/* between runs (title, game over) look for a newer published version of this page and offer a reload */
const myVer=()=>{const m=($('title').querySelector('.small')||{}).textContent;const v=m&&m.match(/v(\d+)/);return v?+v[1]:0};let updV=0;
/* the page is several MB with its art and audio, and the version label is near the top, so stop reading once it has passed */
async function headText(r){if(!r.body||!r.body.getReader)return r.text();const d=r.body.getReader(),q=new TextDecoder();let s='';while(s.length<2e5){const{done,value}=await d.read();if(done)break;s+=q.decode(value,{stream:true});if(/<\/h1><div class="small"[^>]*>v\d+\D/.test(s))break}d.cancel().catch(()=>{});return s}
function checkUpdate(){try{if(typeof fetch!=='function'||!/^https?:/.test(location.protocol))return;fetch(location.href.split('#')[0].split('?')[0]+'?u='+Date.now(),{cache:'no-store'}).then(r=>r.ok?headText(r):'').then(t=>{const m=t.match(/(?:SIGNAL|CHANNEL)<\/h1><div class="small"[^>]*>v(\d+)/);if(m&&+m[1]>myVer()){updV=+m[1];showUpd()}}).catch(()=>{})}catch(e){}}
function showUpd(){if(!updV)return;for(const id of['updT','updO']){const el=$(id);el.innerHTML=`v${updV} is out (you have v${myVer()}). <button>Update now</button>`;el.classList.remove('hidden');const b=el.querySelector('button');if(b)b.onclick=()=>location.reload()}}
resize();drawArch();drawMods();checkUpdate();if(CRT&&document.body)document.body.classList.add('crt');if(gl)demo();requestAnimationFrame(loop);
