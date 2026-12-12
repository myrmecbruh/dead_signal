const TOUCH=typeof window!=='undefined'&&('ontouchstart' in window||(typeof navigator!=='undefined'&&navigator.maxTouchPoints>0));let JOY=[0,0],AJ=[0,0];
function touchUI(){if(!TOUCH||!S)return;{const nm=WEAP[S.weapons[S.wi]].name.split(' ').pop().slice(0,7).toUpperCase();if($('bSwap').textContent!==nm)$('bSwap').textContent=nm;const gn='NADE '+S.gren;if($('bGren').textContent!==gn)$('bGren').textContent=gn;$('bGren').style.opacity=S.gren?1:.45}$('tc').classList.toggle('hidden',S.mode!=='play');$('pc').classList.toggle('hidden',S.mode!=='place')}
/* Touch: left side = move stick, right side = drag to look (holding the drag fires when auto-fire is off).
   JUMP / DASH / weapon sit in a column on the right edge. A touch that starts on one of them only counts as a press
   if it does not slide: it fires on release, or after 0.12 s held still; if it slides more than 10 px it becomes a look-drag instead (even after a held press has fired). */
if(TOUCH&&document.body){document.body.classList.add('touch');const tc=$('tc');let jid=null,lid=null,lx=0,ly=0,jc=[0,0];
 const hold=(id,on,off)=>{const b=$(id);b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();audio();b.classList.add('on');on()},{passive:false});b.addEventListener('touchend',e=>{e.preventDefault();e.stopPropagation();b.classList.remove('on');off&&off()},{passive:false})};
 const startLook=t=>{lid=t.identifier;lx=t.clientX;ly=t.clientY;if(!AUTOAIM&&S){mdown=true;S.fired=false}};
 const tap=(id,act)=>{const b=$(id);let pend=null;
  const fire=()=>{if(!pend||pend.done)return;pend.done=true;b.classList.add('on');setTimeout(()=>b.classList.remove('on'),120);audio();act()};
  b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();const t=e.changedTouches[0];pend={id:t.identifier,x:t.clientX,y:t.clientY,done:false};const me=pend;setTimeout(()=>{if(pend===me)fire()},120)},{passive:false});
  b.addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(!pend||t.identifier!==pend.id||pend.look)continue;if(Math.hypot(t.clientX-pend.x,t.clientY-pend.y)>10){pend.done=true;pend.look=true;if(lid===null){startLook(t);lx=pend.x;ly=pend.y}}}},{passive:false});
  b.addEventListener('touchend',e=>{for(const t of e.changedTouches)if(pend&&t.identifier===pend.id){fire();pend=null}},{passive:false})};
 tap('bJump',()=>{K.Space=true;setTimeout(()=>K.Space=false,120)});tap('bDash',()=>{K.KeyE=true;setTimeout(()=>K.KeyE=false,100)});
 tap('bSwap',()=>{S.wi=(S.wi+1)%S.weapons.length;S.cool=Math.max(S.cool,.15)});tap('bGren',()=>throwNade());hold('bPause',()=>{if(S.mode==='play')pause()});hold('bFS',()=>toggleFS());hold('bBuild',()=>enterBuild());
 hold('bRot',()=>rot());hold('bBack',()=>back());hold('bPlace',()=>{if(S.mode==='place'&&S.sel&&performance.now()>(S.placeAt||0))place()});
 tc.addEventListener('touchstart',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.clientX<innerWidth*.45&&jid===null){jid=t.identifier;const r=$('joy').getBoundingClientRect();jc=[r.left+r.width/2,r.top+r.height/2]}else if(lid===null)startLook(t)}},{passive:false});
 tc.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.identifier===jid){let dx=(t.clientX-jc[0])/60,dy=(t.clientY-jc[1])/60;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}JOY=[dx,dy];{const tv=$('joy').offsetWidth*.3;$('knob').style.transform=`translate(${dx*tv}px,${dy*tv}px)`}}
  else if(t.identifier===lid&&S&&S.mode==='play'){S.yaw-=(t.clientX-lx)*.007*SENS;S.pitch=Math.max(-1.45,Math.min(1.45,S.pitch-(t.clientY-ly)*.007*SENS));lx=t.clientX;ly=t.clientY}}},{passive:false});
 const end=e=>{for(const t of e.changedTouches){if(t.identifier===jid){jid=null;JOY=[0,0];$('knob').style.transform=''}if(t.identifier===lid){lid=null;if(!AUTOAIM){mdown=false;if(S)S.fired=false}}}};tc.addEventListener('touchend',end);tc.addEventListener('touchcancel',end);
 /* overhead views: drag pans; a tap (no drag) selects, a second tap on the same slot acts */
 let lastTap=null,TD=null;const ovm=()=>S&&(S.mode==='build'||S.mode==='place');
 cv.addEventListener('touchstart',e=>{if(!ovm())return;e.preventDefault();const t=e.changedTouches[0];if(!TD)TD={id:t.identifier,x:t.clientX,y:t.clientY,lx:t.clientX,ly:t.clientY,m:0}},{passive:false});
 cv.addEventListener('touchmove',e=>{if(!ovm())return;e.preventDefault();for(const t of e.changedTouches){if(!TD||t.identifier!==TD.id)continue;if(Math.hypot(t.clientX-TD.x,t.clientY-TD.y)>10)TD.m=1;if(TD.m){panBy(t.clientX-TD.lx,t.clientY-TD.ly);TD.lx=t.clientX;TD.ly=t.clientY}}},{passive:false});
 cv.addEventListener('touchend',e=>{if(!ovm()){TD=null;return}e.preventDefault();for(const t of e.changedTouches){if(!TD||t.identifier!==TD.id)continue;const tap=!TD.m;TD=null;if(!tap)continue;S.mouse=[t.clientX,t.clientY];const now=performance.now();
  if(S.mode==='build'){buildPick();if(lastTap&&S.bcell&&lastTap.k===S.bcell&&now-lastTap.t<650){lastTap=null;buildAt(S.bcell)}else lastTap=S.bcell?{k:S.bcell,t:now}:null}
  else{update(0);if(lastTap&&S.sel&&lastTap.k===S.sel.k&&now-lastTap.t<650&&now>(S.placeAt||0)){lastTap=null;place()}else lastTap=S.sel?{k:S.sel.k,t:now}:null}}},{passive:false});
 cv.addEventListener('touchcancel',()=>{TD=null},{passive:false})}
