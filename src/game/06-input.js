/* ---------- pointer lock ---------- */
function lock(){try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function unlock(){try{document.exitPointerLock()}catch(e){}}
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===cv;if(locked)wasLocked=true;else if(S&&S.mode==='play')pause()});
function pause(){S.prev=S.mode;S.mode='pause';mdown=false;
 const cm=[];for(const tl of S.tiles.values())for(const m of comboMsg(tl))if(!cm.includes(m))cm.push(m);const C=CHARS[S.char],sk=Object.entries(C.sk).filter(([l])=>S.lvl>=+l).map(([,v])=>v[0]);
 $('pinfo').innerHTML=`<div><b>${C.name}</b> · tune ${S.lvl} · ${S.tiles.size} plates · ${S.coins} scrap</div><div><b>Damage</b> ×${S.dmgMul.toFixed(2)} · <b>Fire rate</b> ×${S.rateMul.toFixed(2)} · <b>Speed</b> ×${S.speedMul.toFixed(2)}</div>`+
  (sk.length?`<div><b>Skills</b> ${sk.join(' · ')}</div>`:'')+(cm.length?`<div><b>Combos</b> ${cm.join(' · ')}</div>`:'<div>No plate combos yet. Pair matching plates side by side.</div>');
 const sn=S.seen||new Set();$('cdx').innerHTML=Object.entries(TILES).filter(([k])=>sn.has(k)&&k!=='core').map(([k,v])=>`<div><b style="color:rgb(${v.ac.map(q=>q*255|0)})">${v.name}</b> · ${v.desc}</div>`).join('')+
  Object.entries(ENAME).filter(([k])=>sn.has('e:'+k)).map(([k,v])=>`<div><b style="color:#ff3d6e">${v[0]}</b> · ${v[1]}</div>`).join('')||'<div>Nothing logged yet.</div>';
 $('paused').classList.remove('hidden')}
$('resume').onclick=()=>{$('paused').classList.add('hidden');S.mode=S.prev;lock()};
/* overhead views (placing, building): drag to pan, a click without a drag acts */
let PDN=null;function panBy(dx,dy){if(!S||!S.ov)return;const R=cvR(),w=2*Math.tan(.625)*S.ov.h/R.height,p=S.pan||(S.pan=[0,0]);p[0]=Math.max(-90,Math.min(90,p[0]-dx*w));p[1]=Math.max(-90,Math.min(90,p[1]-dy*w))}
function ovAct(){if(S.mode==='build'){buildPick();buildAt(S.bcell)}else if(S.mode==='place'&&S.sel&&performance.now()>(S.placeAt||0)){if(place())lock()}}
addEventListener('mousemove',e=>{if(!S)return;if(S.mode==='place'||S.mode==='build'){if(PDN){if(Math.hypot(e.clientX-PDN.x,e.clientY-PDN.y)>6)PDN.m=1;if(PDN.m){panBy(e.clientX-PDN.lx,e.clientY-PDN.ly);PDN.lx=e.clientX;PDN.ly=e.clientY;return}}S.mouse=[e.clientX,e.clientY];return}if(S.mode!=='play')return;if(!locked&&wasLocked)return;
 S.yaw-=e.movementX*.0023*SENS;S.pitch=Math.max(-1.45,Math.min(1.45,S.pitch-e.movementY*.0023*SENS))});
cv.addEventListener('mousedown',e=>{if(!S)return;
 if(S.mode==='build'||S.mode==='place'){S.mouse=[e.clientX,e.clientY];if(e.button===2){if(S.mode==='place')rot();return}if(e.button===0)PDN={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,m:0};return}
 if(!locked){lock();if(wasLocked)return}
 if(S.mode==='play'&&e.button===0){mdown=true;S.fired=false}});
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mouseup',()=>{mdown=false;if(S)S.fired=false;if(PDN&&S&&!PDN.m&&(S.mode==='build'||S.mode==='place'))ovAct();PDN=null});
addEventListener('keydown',e=>{K[e.code]=true;if(!S)return;const n=+e.key;if(n>=1&&n<=S.weapons.length){S.wi=n-1;S.cool=Math.max(S.cool,.15)}
 if(e.code==='KeyR'&&S.mode==='place')rot();if(e.code==='KeyF'&&S.mode==='play'&&S.near)openShop(S.near);if(e.code==='Escape'&&S.mode==='shop')closeShop();if((e.code==='Escape'||e.code==='Backspace')&&S.mode==='place'){e.preventDefault();back()}if(e.code==='KeyP'&&S.mode==='play'){unlock();pause()}if(e.code==='KeyV'){PIX=PIX>=4?1:PIX+1;$('sPix').value=PIX;try{localStorage.setItem('dc_pix',PIX)}catch(_){}resize();toast('Pixel size '+PIX)}if(S.mode==='intro'&&(e.code==='Enter'||e.code==='Space'||e.code==='Escape')){e.preventDefault();closeIntro();return}if(e.code==='KeyG'&&S.mode==='play')throwNade();if(e.code==='KeyB'){if(S.mode==='play')enterBuild();else if(S.mode==='build')exitBuild()}if(e.code==='Escape'&&S.mode==='build')exitBuild();if(e.code==='F3'){e.preventDefault();setDbg(!DBG)}if(e.code==='Space')e.preventDefault()});
addEventListener('keyup',e=>K[e.code]=false);
addEventListener('blur',()=>{K={};mdown=false});

