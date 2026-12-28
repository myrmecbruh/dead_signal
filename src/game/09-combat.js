function burst(x,y,z,c,n,sp){if(Q>=4)n=n>>1;for(let i=0;i<n;i++)S.fx.push({x,y,z,vx:rnd(-sp,sp),vy:rnd(0,sp*1.2),vz:rnd(-sp,sp),life:rnd(.4,.9),c,s:rnd(.08,.22)})}
function raySphere(o,d,c,r){const oc=sub(o,c),b=dot(oc,d),h=b*b-(dot(oc,oc)-r*r);return h<0?-1:-b-Math.sqrt(h)}
const isBoss=e=>e.k==='boss'||e.k==='anchor';
const ENAME={anchor:['The Anchor','Five eyes. A huge mass that tears down guard rails. Mind the gaps.'],mite:['Crawler','One eye. Fast static that climbs the edges.'],husk:['Hulk','Three eyes. Slow and tough; flares red before a heavy hit.'],spit:['Floater','Two eyes. Flies and spits from range.'],split:['Splitter','Two eyes. Bursts into three crawlers.'],mole:['Burrower','Two eyes. Tunnels under the floor. Watch for cracks.'],warden:['Warden','Three eyes. Shielded front. Flank it or break the shield.'],boss:['Test Signal','Five eyes. Corrupts plates. Kill it to clean them all.']};
function mk(k,x,y,z){if(S&&S.seen)S.seen.add('e:'+k);return{k,x,y,z,hp:EN[k].hp*EHP(),hit:0,cd:rnd(1,2),bite:0,ph:rnd(0,9),dead:false}}
function damage(e,n){e.hp-=n;e.hit=.09;if(e.hp<=0&&!e.dead){e.dead=true;const d=EN[e.k];S.kills++;if(S.harvest)S.pl.hp=Math.min(S.pl.max,S.pl.hp+1);
 for(let i=0;i<d.xp;i++)S.orbs.push({x:e.x+rnd(-.6,.6),y:e.y+rnd(-.4,.4),z:e.z+rnd(-.6,.6),life:30});
 const cn=e.k==='mite'?(Math.random()<.4?1:0):e.k==='husk'?2:e.k==='boss'?25:1;for(let i=0;i<cn;i++)S.orbs.push({x:e.x+rnd(-.6,.6),y:e.y+rnd(-.4,.4),z:e.z+rnd(-.6,.6),life:30,c:1});
 burst(e.x,e.y,e.z,d.col,e.k==='boss'?90:e.k==='husk'?22:12,e.k==='boss'?12:6);for(let i=0;i<(e.k==='boss'?60:16);i++){const g=rnd(.3,1);S.fx.push({x:e.x+rnd(-1,1)*EN[e.k].r,y:e.y+rnd(-1,1)*EN[e.k].r,z:e.z+rnd(-1,1)*EN[e.k].r,vx:rnd(-.6,.6),vy:rnd(0,1.5),vz:rnd(-.6,.6),life:rnd(.5,1.2),c:[g,g,g*1.05],s:rnd(.1,.25),g:0})}if(!sfx('kill',{x:e.x,z:e.z,v:e.k==='husk'?1.3:1})){hiss(.25,.12,3000);tone(420,.12,'triangle',.05,.3)}
 if(e.k==='split')for(let i=0;i<3;i++)S.en.push(mk('mite',e.x+rnd(-1,1),e.y,e.z+rnd(-1,1)));
 if(e.k==='anchor')for(let i=0;i<25;i++)S.orbs.push({x:e.x+rnd(-1,1),y:e.y+rnd(-.4,.4),z:e.z+rnd(-1,1),life:30,c:1});
 if(isBoss(e)){S.bossKills++;S.stairDue=1;S.boss=null;S.shake=.6;for(const t of S.tiles.values()){t.cor=0;t.cl=0}for(const w of S.rails)w.off=0;S.bsig=null;toast(e.k==='boss'?'The test signal broke. Every plate is clean.':'The Anchor sank. Rails restored.');S.reward=1;S.pl.hp=Math.min(S.pl.max,S.pl.hp+40);if(!sfx('boss_down')){tone(80,1.2,'sawtooth',.1,.25);hiss(1,.25,500)}}}}
const BINTRO={boss:['TEST SIGNAL','The channel\'s own test pattern has gone bad, and it wants the frequency back.',['It eats your plates. A plate it takes turns red and stops working: stand on it for 3 seconds to reclaim it (that drains your signal while you do).','Every few seconds it fires a ring of shots. Sidestep through the gaps.','Kill it and every plate is cleaned, you get 40 signal back, and you choose a rare part.']],
 anchor:['THE ANCHOR','A huge mass of static that climbs up over the edge and drags the channel down.',['It tears down the guard rails near it. Without rails you can fall off the plates.','It is slow but very tough and hits hard. Keep moving and keep your distance.','Kill it and the rails come back, you get 40 signal back, and you choose a rare part.']]};
function bossIntro(k){const b=BINTRO[k];if(!b)return;try{if(localStorage.getItem('dc_seen_'+k))return;localStorage.setItem('dc_seen_'+k,'1')}catch(e){}
 S.prev=S.mode;S.mode='intro';mdown=false;unlock();$('bisub').textContent='Boss · five eyes';$('bih').textContent=b[0];$('bip').textContent=b[1];$('bil').innerHTML=b[2].map(x=>'<li>'+x+'</li>').join('');$('bintro').classList.remove('hidden')}
function closeIntro(){if(S.mode!=='intro')return;$('bintro').classList.add('hidden');S.mode='play';lock()}
function spawnBoss(){const a=Math.random()*Math.PI*2,p=S.pl;let e;
 if(S.bossN%2===1&&S.segs.length){const pl=S.esegs.length?S.esegs:S.segs;spawnAt('anchor',pl[Math.random()*pl.length|0],0);e=S.en.pop();e.ript=4}else e=mk('boss',p.x+Math.cos(a)*46,-14,p.z+Math.sin(a)*46);
 e.hp=e.max=(e.k==='anchor'?3000:2200)*.45*EHP()*(1+.35*S.bossN)*(S.modN==='Heavy static'?1.25:S.modN==='Clear night'?.75:1);$('bossn').textContent=e.k==='anchor'?'THE ANCHOR':'TEST SIGNAL';$('warn').textContent='A TEST SIGNAL IS BREAKING THROUGH';e.cd=4;S.bossN++;S.boss=e;S.en.push(e);bossIntro(e.k);S.warnT=3.5;S.intro=3;$('lbox').classList.add('on');setTimeout(()=>$('lbox').classList.remove('on'),3000);sfx('boss_in')||tone(60,2,'sawtooth',.1,1.5);hiss(1.5,.15,700)}
function aimDir(){const f=fwd();if(!TOUCH||!S)return f;const eye=eyePos();let best=null,bc=.965;for(const e of S.en){if(e.dead||e.y<(e.base||0)-10||!seeE(eye,e))continue;const v=sub([e.x,e.y,e.z],eye),l=Math.hypot(...v);if(l>40)continue;const c=dot(norm(v),f);if(c>bc&&rayWalls(eye,norm(v),l)>=l-EN[e.k].r){bc=c;best=v}}return best?norm(add(scl(f,.35),scl(norm(best),.65))):f}
/* Breaker swings. a/b: view-model yaw and elevation (start, end); wa/wy: world arc yaw offset and height (start, end); f: whoosh pitch.
   Quick swings chain 0 slash -> 1 backhand -> 2 overhead chop (finisher); a fresh combo sometimes opens with 3 uppercut. */
const SWING=[{a:[-1.15,1.0],b:[.35,-.15],wa:[-.8,.8],wy:[.25,-.15],f:140},{a:[.95,-1.1],b:[-.1,.3],wa:[.8,-.8],wy:[-.1,.25],f:160},
 {a:[-.2,.15],b:[1.25,-.75],wa:[-.15,.15],wy:[1.1,-.6],f:110},{a:[.55,-.45],b:[-.85,.95],wa:[.35,-.35],wy:[-.5,1.0],f:190}];
/* Degausser: a lobbed vacuum-tube grenade. Bounces, then a degaussing pulse: heavy damage to static within 6, knockback, sets off canisters.
   2 charges to start, max 3, +1 every 30 s and from Dead Drop crates. G on desktop, NADE button on touch. */
function throwNade(){if(S.mode!=='play'||S.gren<1)return;S.gren--;S.nThrown++;const eye=eyePos(),f=aimDir();S.nades.push({x:eye[0]+f[0]*.6,y:eye[1]-.2,z:eye[2]+f[2]*.6,vx:f[0]*15+S.pl.vx*.4,vy:f[1]*15+4,vz:f[2]*15+S.pl.vz*.4,t:1.1});sfx('grenade_throw')||tone(500,.12,'triangle',.05,.6);hiss(.15,.05,3000)}
function degauss(n){S.lt.push({x:n.x,y:Math.max(.5,n.y+1),z:n.z,r:22,c:[1,1,1],life:.7,max:.7});S.shake=Math.max(S.shake,.45);tone(90,.9,'sine',.12,.4);tone(55,1.2,'sawtooth',.06,.5);hiss(.5,.2,1200);
 for(let i=0;i<70;i++){const a=Math.random()*6.283,v=rnd(4,12);S.fx.push({x:n.x,y:n.y+.4,z:n.z,vx:Math.cos(a)*v,vy:rnd(0,6),vz:Math.sin(a)*v,life:rnd(.3,.7),c:TVB[i%7],s:rnd(.12,.28),g:4})}
 for(let i=0;i<32;i++){const a=i/32*6.283;S.fx.push({x:n.x,y:n.y+.3,z:n.z,vx:Math.cos(a)*16,vy:0,vz:Math.sin(a)*16,life:.35,c:TVB[i%7],s:.25,g:0})}
 for(const e of S.en){if(e.dead)continue;const dx=e.x-n.x,dz=e.z-n.z,d=Math.hypot(dx,e.y-n.y,dz);if(d>6+EN[e.k].r)continue;damage(e,(140-70*Math.min(1,d/6))*S.dmgMul);if(!isBoss(e)&&!e.climb){const h=Math.hypot(dx,dz)||1;e.x+=dx/h*3;e.z+=dz/h*3}}
 for(const c of S.cans)if(c.fuse==null&&Math.hypot(c.x-n.x,c.z-n.z)<6)c.fuse=.15;
 if(!LOWSHK&&document.body){document.body.classList.remove('dg');void document.body.offsetWidth;document.body.classList.add('dg');setTimeout(()=>document.body.classList.remove('dg'),650)}}
function fire(w){const eye=eyePos(),f=aimDir(),r=norm(cross(f,[0,1,0])),u=cross(r,f),mult=S.dmgMul*(S.amp?S.ampM:1)*(S.pilotOn?1.25:1);
 if(w.melee){S.swK=S.time-(S.swT??-9)<.75?(S.swK===0||S.swK===3?1:S.swK===1?2:0):(Math.random()<.3?3:0);S.swT=S.time;S.swing=S.swD=S.swK===2?.3:.24;
  const SW=SWING[S.swK];if(!sfx('swing',{r:S.swK===2?.85:.96+.05*S.swK})){hiss(.16,.12,600+S.swK*150);tone(SW.f*(.95+Math.random()*.1),.15,'triangle',.05,.5)}const p=S.pl,fx=-Math.sin(S.yaw),fz=-Math.cos(S.yaw);let n=0;
  for(let q=0;q<=14;q++){const u=q/14,a=S.yaw+SW.wa[0]+(SW.wa[1]-SW.wa[0])*u,rr=w.range*S.reach*.8;S.fx.push({x:p.x-Math.sin(a)*rr,y:p.y+1.2+SW.wy[0]+(SW.wy[1]-SW.wy[0])*u,z:p.z-Math.cos(a)*rr,vx:0,vy:0,vz:0,life:.08+u*.12,c:w.col,s:.16,g:0})}
  for(const e of S.en){if(e.dead)continue;const er=EN[e.k].r,dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz)||1;
   if(d-er<w.range*S.reach&&Math.abs(e.y-(p.y+1))<er+1.8&&(dx*fx+dz*fz)/d>.4){const ev=sub([e.x,e.y,e.z],eye),el=Math.hypot(...ev);if(rayWalls(eye,norm(ev),el)<el-er)continue;pdmg(e,w.dmg*mult*S.meleeMul);if(S.leech)p.hp=Math.min(p.max,p.hp+S.leech);n++;if(!isBoss(e)){e.x+=dx/d*1.6;e.z+=dz/d*1.6}burst(e.x,e.y,e.z,w.col,4,4)}}
  for(const c of S.cans){const dx=c.x-p.x,dz=c.z-p.z,d=Math.hypot(dx,dz)||1;if(d<w.range*S.reach+.6&&(dx*fx+dz*fz)/d>.4&&c.fuse==null)c.fuse=.05}
  if(n){S.hs=.045;S.shake=Math.max(S.shake,S.swK===2?.22:.1);sfx('swing_hit',{r:S.swK===2?.85:1})||tone(S.swK===2?55:70,.15,'square',.07,.5)}return}
 S.recoil=w.pel>1?.16:.08;S.flash=.05;S.shake=Math.max(S.shake,w.pel>1?.08:.03);
 if(sfx(w.pel>1?'scatter':w.auto?'carrier':'tuner')){}else if(w.pel>1){hiss(.22,.2,900);tone(90,.2,'square',.07,.5);tone(45,.25,'sine',.08,.6)}else if(w.auto){tone(300,.05,'square',.03,.6);hiss(.05,.05,4000);tone(150,.04,'sine',.03,.5)}else{tone(70,.08,'sine',.07,.5);tone(520,.09,'square',.05,.35);hiss(.07,.07,3500)}
 const mz=add(add(add(eye,scl(f,.9)),scl(r,.27)),scl(u,-.22));
 for(let i=0;i<w.pel;i++){const dir=norm([f[0]+rnd(-1,1)*w.spr+r[0]*0,f[1]+rnd(-1,1)*w.spr,f[2]+rnd(-1,1)*w.spr]);
  let best=null,hc=null,bt=rayWalls(eye,dir,90);for(const e of S.en){if(e.dead||!seeE(eye,e))continue;const t=raySphere(eye,dir,[e.x,e.y,e.z],EN[e.k].r);if(t>0&&t<bt){bt=t;best=e}}
  for(const c of S.cans){const t=raySphere(eye,dir,[c.x,.6,c.z],.65);if(t>0&&t<bt){bt=t;best=null;hc=c}}if(hc&&hc.fuse==null)hc.fuse=.05;
  S.lines.push({a:mz,b:add(eye,scl(dir,bt)),c:w.col,life:.06,max:.06});if(i===0){S.fx.push({x:mz[0],y:mz[1],z:mz[2],vx:rnd(-.3,.3)+f[0],vy:.8,vz:rnd(-.3,.3)+f[2],life:.4,c:[.35,.35,.35],s:.2,g:-1});if(!w.auto||Math.random()<.5){const sv=add(scl(r,2.5),[0,2.5,0]);S.fx.push({x:mz[0]-f[0]*.6,y:mz[1],z:mz[2]-f[2]*.6,vx:sv[0]+rnd(-.5,.5),vy:sv[1],vz:sv[2]+rnd(-.5,.5),life:.7,c:[.75,.6,.25],s:.07,g:14})}}if(best){pdmg(best,w.dmg*mult);if(!isBoss(best)&&!best.climb){best.x+=dir[0]*.35;best.z+=dir[2]*.35}burst(...add(eye,scl(dir,bt)),[1,1,1],2,3)}}}
function lance(w,c){const eye=eyePos(),f=aimDir(),rt=norm(cross(f,[0,1,0])),mult=S.dmgMul*(S.amp?S.ampM:1)*(S.pilotOn?1.25:1),bt=rayWalls(eye,f,90),mz=add(add(eye,scl(f,.9)),scl(rt,.27)),end=add(eye,scl(f,bt));
 for(const e of S.en){if(e.dead||!seeE(eye,e))continue;const tt=raySphere(eye,f,[e.x,e.y,e.z],EN[e.k].r+.2);if(tt>0&&tt<bt){pdmg(e,w.dmg*(.3+.7*c)*mult);burst(e.x,e.y,e.z,w.col,6,5)}}
 for(const cn of S.cans){const tt=raySphere(eye,f,[cn.x,.6,cn.z],.65);if(tt>0&&tt<bt&&cn.fuse==null)cn.fuse=.05}
 for(let q=0;q<3;q++){const o=scl(rt,(q-1)*.06);S.lines.push({a:add(mz,o),b:add(end,o),c:scl(w.col,1.2),life:.15,max:.15})}
 for(let q=0;q<12;q++){const k=q/12*bt;S.fx.push({x:eye[0]+f[0]*k,y:eye[1]+f[1]*k,z:eye[2]+f[2]*k,vx:rnd(-.5,.5),vy:rnd(-.5,.5),vz:rnd(-.5,.5),life:.35,c:w.col,s:.15,g:0})}
 S.lt.push({x:end[0],y:end[1],z:end[2],r:12,c:w.col,life:.3,max:.3});S.recoil=.25;S.flash=.08;S.shake=Math.max(S.shake,.12+.15*c);if(S.chS){try{S.chS.stop()}catch(e){}S.chS=null}if(!sfx('lance_fire',{v:.5+.5*c})){tone(120,.4,'sawtooth',.07,.4);hiss(.4,.15,2500)}}
function spawn(){const t=TT(),C=S.segs.filter(s=>s.ch),E=S.esegs.length?S.esegs:C.length?C:S.segs;if(!E.length)return;const sg=E[Math.random()*E.length|0];
 let k=pickW(FLOORS[Math.min(FLOORS.length-1,(sg.lv||0)+1)].mix);/* Wyatt fork: each deck has its own static mix */
 if(k==='husk'&&t<12)k='mite';if(k==='warden'&&t<20)k='mite';if(k==='spit'&&S.en.filter(e=>e.k==='spit').length>=5+t/60)k='mite';
 if(EN[k].fly){const a=Math.random()*Math.PI*2,R=rnd(52,62),p=S.pl,e=mk(k,p.x+Math.cos(a)*R,p.y+rnd(-10,-4),p.z+Math.sin(a)*R);e.base=(p.lv||0)*LH;S.en.push(e);return}
 spawnAt(k,sg,rnd(-CS/2+.9,CS/2-.9))}
