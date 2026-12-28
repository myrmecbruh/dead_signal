
function update(dt){
 const p=S.pl;
 for(const l of S.lines)l.life-=dt;S.lines=S.lines.filter(l=>l.life>0);
 S.toastT=Math.max(0,S.toastT-dt);if(S.mode==='play')for(const w of S.rails)if(w.off>0){w.off-=dt;if(w.off<=0){w.off=0;S.bsig=null}}
 if(S.reward&&S.mode==='play'){S.reward=0;bossReward()}else if(S.stairDue&&S.mode==='play')forceStair();if(S.mode==='play'){S.hT=(S.hT||0)-dt;if(S.hT<=0){S.hT=5;S.hist.push([+S.time.toFixed(1),S.en.length,S.kills,S.lvl,Math.max(0,p.hp|0),Math.round(FPS),Q])}}if(S.tips&&S.mode==='play'){const tp=S.tips[0];if(tp&&S.time>=tp[0]){toast(tp[1]);S.tips.shift()}}for(const l of S.lt)l.life-=dt;S.lt=S.lt.filter(l=>l.life>0);S.static=Math.max(0,S.static-dt);S.recoil=Math.max(0,S.recoil-dt*.8);S.swing=Math.max(0,S.swing-dt);S.flash-=dt;S.shake=Math.max(0,S.shake-dt);S.hurtT=Math.max(0,S.hurtT-dt);if(S.dmgI&&S.mode==='play'){for(const d of S.dmgI)d.t-=dt;S.dmgI=S.dmgI.filter(d=>d.t>0)}
 if(S.mode==='build'){buildPick();return}
 if(S.mode==='place'){const cs=cands();let pt=[S.pl.x,S.pl.z];
  if(S.ov&&S.mouse){const k=Math.tan(.625),a=W/H,R=cvR(),nx=(S.mouse[0]-R.left)/R.width*2-1,ny=1-(S.mouse[1]-R.top)/R.height*2;pt=[S.ov.cx+nx*k*a*S.ov.h,S.ov.cz-ny*k*S.ov.h]}
  let best=null,bd=1e9;for(const c of cs){const d=Math.hypot(c.x*T-pt[0],c.z*T-pt[1]);if(d<bd){bd=d;best=c}}S.sel=best;S.cands=cs;S.selOk=best&&S.L?validPlace(best,S.L):false;return}
 if(S.mode!=='play')return;
 if(S.hs>0){S.hs-=dt;return}
 S.time+=dt;
 const sy=Math.sin(S.yaw),cy=Math.cos(S.yaw);let mx=0,mz=0;
 if(K.KeyW||K.ArrowUp)mz++;if(K.KeyS||K.ArrowDown)mz--;if(K.KeyD)mx++;if(K.KeyA)mx--;if(Math.hypot(JOY[0],JOY[1])>.25){mx+=JOY[0];mz-=JOY[1]}
 if(K.ArrowLeft)S.yaw+=2.4*dt;if(K.ArrowRight)S.yaw-=2.4*dt;
 let vx=-sy*mz+cy*mx,vz=-cy*mz-sy*mx;const l=Math.hypot(vx,vz);if(l){vx/=l;vz/=l}
 for(const fl of S.fields)fl.t-=dt;S.fields=S.fields.filter(fl=>fl.t>0);S.still=l||!p.ground?0:S.still+dt;S.pilotOn=S.pilot&&S.still>1;
 S.dashCd-=dt;S.inv-=dt;S.warnT-=dt;if(S.intro>0){S.intro-=dt;S.shake=Math.max(S.shake,.08)}
 if(K.KeyE&&S.dashCd<=0){const dx=l?vx:-sy,dz=l?vz:-cy;p.vx=dx*30;p.vz=dz*30;S.dashCd=2.2*(S.dashMul||1);if(S.deadair)S.fields.push({x:p.x,z:p.z,t:3});S.inv=.25;if(S.slam){for(const e of S.en)if(!e.dead&&!e.climb&&Math.hypot(e.x-p.x,e.z-p.z)<4.5)damage(e,30*S.dmgMul*S.meleeMul);burst(p.x,.3,p.z,[.4,.95,1],16,6)}if(!sfx('dash')){hiss(.2,.1,1500);tone(300,.15,'sine',.05,2)}}
 const sp=9*S.speedMul*(K.ShiftLeft||K.ShiftRight?1.35:1),acc=S.inv>0?0:Math.min(1,dt*(p.ground?12:3));
 p.vx+=(vx*sp-p.vx)*acc;p.vz+=(vz*sp-p.vz)*acc;{// move in steps of at most 0.2 so a dash (30 units/s) cannot tunnel through rails, walls or props
  const mx=p.vx*dt,mz=p.vz*dt,ns=Math.max(1,Math.ceil(Math.hypot(mx,mz)/.2)),RL=S.rails.some(w=>w.off>0)?S.rails.filter(w=>!(w.off>0)):S.rails;
  for(let i=0;i<ns;i++){p.x+=mx/ns;p.z+=mz/ns;pushOut(p,.45,null,p.y);pushOut(p,.45,RL,p.y)}}
 if(p.ground&&l)S.bob+=dt*Math.hypot(p.vx,p.vz)*.9;
 if(K.Space&&p.ground){p.vy=8.2;p.ground=false;sfx('jump')||tone(160,.12,'triangle',.04,1.6)}
 p.vy-=24*dt;p.y+=p.vy*dt;const fh=floorH(p.x,p.z,p.y),on=fh?fh.t:null;
 if(fh&&p.y<=fh.h&&p.y>fh.h-1.3&&p.vy<=0){p.lv=fh.lv;if(!p.ground&&p.vy<-6)sfx('land')||tone(80,.1,'sine',.06);if(!p.ground&&S.padT&&p.vy<-8){if(adjHas(S.padT,'spike')){for(const e of S.en)if(!e.dead&&!e.climb&&Math.hypot(e.x-p.x,e.z-p.z)<5.5)damage(e,70*S.dmgMul);burst(p.x,.3,p.z,[.9,.3,.25],30,8);S.shake=Math.max(S.shake,.35);tone(55,.4,'square',.09,.5)}S.padT=null}p.y=fh.h;p.vy=0;p.ground=true}else p.ground=false;
 if((p.lv||0)+1!==S.floor){S.floor=(p.lv||0)+1;applyFloor();if(!S.seenDeck)S.seenDeck={};if(!S.seenDeck[S.floor]&&S.floor>1){sfx('floor_up');S.seenDeck[S.floor]=1;$('warn').textContent=FLOORS[S.floor].code+' · '+FLOORS[S.floor].n.toUpperCase();S.warnT=3;toast(FLOORS[S.floor].tip);S.picks.push([S.time|0,'floor',FLOORS[S.floor].code])}}
 if(fh&&fh.ramp&&fh.t===S.stairTop&&p.ground&&fh.h>=(fh.lv+1)*LH-.8){toSurface();return}
 if(p.ground&&!(S.skyT>0)){S.lgx=p.x;S.lgz=p.z}
 if(p.y<-28){hurt(20,1,null,null,'fall');if(S.mode!=='play')return;// déjà vu: drop back in from high above the last floor you stood on, through falling snow
  const gx=Math.round((S.lgx||0)/CS)*CS,gz=Math.round((S.lgz||0)/CS)*CS,okf=floorH(gx,gz),ok=okf&&!okf.ramp;Object.assign(p,{x:ok?gx:0,z:ok?gz:0,y:(ok?okf.h:0)+42,vy:-4,vx:0,vz:0});S.skyT=4;S.skyDir=1;S.inv=3;tone(600,.5,'sine',.06,.2);toast('The signal drops you back in')}
 if(S.skyT>0){S.skyT-=dt;if(p.ground){S.skyT=0;S.shake=Math.max(S.shake,.5);burst(p.x,.2,p.z,[.6,.6,.65],40,9);sfx('land',{v:2,r:.7})||tone(60,.4,'square',.1,.5);hiss(.4,.2,500)}}
 S.amp=!!(on&&p.ground&&on.t==='amp'&&!on.cor);S.ampM=1.6+.2*((on&&on.rk)||0);S.mend=!!(on&&p.ground&&on.t==='mend'&&!on.cor);if(S.mend)p.hp=Math.min(p.max,p.hp+7*(1+.6*(on.rk||0))*(adjHas(on,'mend')?1.5:1)*dt);
 if(on&&p.ground&&on.t==='pad'&&!on.cor&&Math.hypot(p.x-on.px,p.z-on.pz)<1.6&&p.vy<=0){p.vy=17;p.ground=false;S.padT=on;p.vx*=1.6;p.vz*=1.6;tone(220,.4,'sine',.08,3);burst(on.px,.3,on.pz,TILES.pad.ac,14,5)}
 {const ph=S.time%2.4,pp=S.spkP??ph;S.spkP=ph;if(pp<1.6&&ph>=1.6||pp>ph){let near=false;for(const tl of S.tiles.values())if(tl.t==='spike'&&!tl.cor&&Math.hypot(p.x-tl.px,p.z-tl.pz)<12){near=true;break}
  if(near){if(pp>ph){if(!sfx('spike')){tone(160,.12,'sawtooth',.05,.4);hiss(.15,.1,2500)}}else{tone(700,.7,'square',.012,1.3);hiss(.7,.03,5000)}}}}// spike warning rattle 0.8 s before each strike, snap on strike
 S.spkCd=(S.spkCd||0)-dt;if(on&&p.ground&&on.t==='spike'&&!on.cor&&(S.time%2.4)<.8&&S.spkCd<=0){S.spkCd=.8;hurt(10,0,null,null,'spike plate')}
 S.onCor=on&&on.cor&&p.ground?on:null;if(S.onCor){p.hp-=4*dt;S.dmgBy.corruption=(S.dmgBy.corruption||0)+4*dt;S.lastHit='corruption';on.cl=(on.cl||0)+dt;if(on.cl>=3){on.cor=0;on.cl=0;burst(p.x,.5,p.z,[.4,.95,1],30,7);toast('Plate reclaimed');tone(500,.5,'sine',.07,2)}if(p.hp<=0){hurt(0,1);if(S.mode!=='play')return}}
 if(S.boss&&!S.boss.dead){S.corT-=dt;if(S.corT<=0){S.corT=7;const L=[...S.tiles.entries()].filter(([k,t])=>t.t!=='core'&&!t.cor).map(([k,t])=>{const[x,z]=k.split(',').map(Number);return[t,Math.hypot(x*T-S.boss.x,z*T-S.boss.z),x,z]}).sort((a,b)=>a[1]-b[1]);
  if(L.length){const[t,,x,z]=L[Math.random()*Math.min(3,L.length)|0];t.cor=1;t.cl=0;t.mt=4;t.cort=S.time;burst(x*T,.5,z*T,[.8,.1,.2],30,6);hiss(.8,.12,300);toast('The test signal is eating a plate. Stand on it to reclaim it.')}}}
 S.cool-=dt;const w=WEAP[S.weapons[S.wi]],tg=AUTOAIM&&S.cool<=0&&onTarget(w),fd=mdown||tg;S.onT=tg;S.chgF=Math.max(0,(S.chgF||0)-dt);if(w.charge){// Coil Lance charges itself; auto-fire waits for full charge, a click fires early (at least 15%)
  if(S.cool<=0){const was=S.chg||0;S.chg=Math.min(1,was+dt*1.1);if(!was){const q=sfx('lance_charge',{r:1.76});S.chS=q&&q.stop?q:null}if(S.chg>=1&&was<1){S.chgF=.35;tone(1250,.14,'triangle',.05,1.5);tone(2500,.08,'sine',.02)}else if(!S.chS&&S.chg<1&&Math.floor(S.chg*4)>Math.floor(was*4))tone(300+S.chg*600,.07,'square',.02)}
  if(S.cool<=0&&((mdown&&!S.fired&&S.chg>.15)||(AUTOAIM&&S.chg>=1&&onTarget(w)))){lance(w,S.chg);S.chg=0;S.cool=w.rate/S.rateMul;S.fired=true}}
 else if(fd&&S.cool<=0&&(w.auto||!S.fired||AUTOF||tg)){fire(w);if(S.repeater&&!w.melee&&++S.shotN%5===0)fire(w);S.cool=w.rate/S.rateMul;S.fired=true}
 S.wT=(S.wT==null?40:S.wT)-dt;if(S.wT<=0){S.calm=!S.calm;S.wT=S.calm?10:30+Math.min(20,S.time/20);toast(S.calm?'Signal clear · catch your breath':'Interference rising');tone(S.calm?520:90,.8,S.calm?'sine':'sawtooth',.06,S.calm?1.5:.6)}
 if(!S.calm)S.brT-=dt;if(S.brT<=0&&S.segs.length){S.brT=Math.max(6,16-TT()/20);const H=S.segs.filter(s=>s.hot),C=S.segs.filter(s=>s.ch),pl=H.length&&Math.random()<.45?H:C.length&&Math.random()<.75?C:S.esegs.length?S.esegs:S.segs,sg=pl[Math.random()*pl.length|0];
  S.breaches.push({s:sg,t:1.6,n:(3+(Math.random()*4|0)+Math.floor(TT()/120))*(sg.hot||1)*(S.modB||1)|0,k:TT()>40&&Math.random()<.3?'husk':'mite',d:0});if(!sfx('breach',{x:sg.x,z:sg.z})){hiss(1.2,.07,250);tone(70,1.2,'sawtooth',.05,1.3)}}
 for(const b of S.breaches){b.t-=dt;if(b.t<=0){b.d-=dt;if(b.d<=0&&b.n>0){b.n--;b.d=.3;if(S.en.length<110)spawnAt(b.k==='husk'&&b.n%3===0?'husk':'mite',b.s,rnd(-CS/2+.9,CS/2-.9))}}}S.breaches=S.breaches.filter(b=>b.n>0);
 S.moleT=(S.moleT==null?90:S.moleT)-(S.calm?0:dt);if(S.moleT<=0&&S.cells.size>9){S.moleT=Math.max(8,20-TT()/30);const ks=[...S.cells.entries()].filter(([k,c])=>{if(c.ramp)return false;const[X,Z]=k.split(',').map(Number);return Math.hypot(X*CS-S.pl.x,Z*CS-S.pl.z)>9}).map(([k])=>k);
  if(ks.length){const[X,Z,L=0]=ks[Math.random()*ks.length|0].split(',').map(Number);S.cracks.push({x:X*CS,z:Z*CS,lv:L,t:1.6,n:1+(TT()>200?1:0)});if(!sfx('breach',{x:X*CS,z:Z*CS,r:.7})){tone(55,1.4,'sawtooth',.05,.7);hiss(1.4,.05,180)}}}
 for(const q of S.dust){q.t-=dt;if(q.t<=0)for(let j=0;j<6;j++)S.fx.push({x:q.x+rnd(-2.5,2.5),y:(q.y||0)+.1,z:q.z+rnd(-2.5,2.5),vx:rnd(-1.5,1.5),vy:rnd(.3,1.2),vz:rnd(-1.5,1.5),life:rnd(.4,.8),c:[.42,.4,.37],s:rnd(.15,.3),g:1})}S.dust=S.dust.filter(q=>q.t>0);
 for(const c of S.cracks){c.t-=dt;if(c.t<=0){for(let i=0;i<c.n;i++){const e=mk('mole',c.x+rnd(-.6,.6),.6,c.z+rnd(-.6,.6));e.lv=c.lv||0;e.base=e.lv*LH;e.y=e.base+EN.mole.r*.75;S.en.push(e)}burst(c.x,(c.lv||0)*LH+.4,c.z,[.45,.38,.3],26,6);S.shake=Math.max(S.shake,.15);hiss(.4,.15,500)}}S.cracks=S.cracks.filter(c=>c.t>0);
 if(!S.calm)S.spawnT-=dt;if(S.spawnT<=0){S.spawnT=(S.modS||1)*Math.max(.35,1.6-TT()*.006)*Math.max(.5,Math.min(1.3,8/(S.nEdges+4)));if(S.en.length<85){spawn();if(TT()>70&&Math.random()<.35)spawn()}}
 if(S.time>=S.nextBoss){S.nextBoss+=150;spawnBoss()}
 flow();const ph=p.y+1.1;
 for(const e of S.en){const d=EN[e.k];e.hit-=dt;e.cd-=dt;e.bite-=dt;e.ph+=dt;
  const dx=p.x-e.x,dz=p.z-e.z,dist=Math.hypot(dx,dz)||1,ct=tileAt(e.x,e.z,e.lv||0);
  if(e.climb===true&&S.cells.has(gk(Math.round(e.x/CS),Math.round(e.z/CS),e.lv||0))){e.dead=true;continue}
  let s=d.sp*.25*(1+TT()/420);if(ct&&ct.t==='spike'&&!ct.cor&&!e.climb&&!d.fly&&(S.time%2.4)<.8)damage(e,30*(1+.5*(ct.rk||0))*(adjHas(ct,'snare')?1.5:1)*S.dmgMul*dt);if(e.dead)continue;for(const fl of S.fields)if(Math.hypot(e.x-fl.x,e.z-fl.z)<4.5){s*=.35;break}if(S.snc&&S.snc.has(gk(Math.round(e.x/CS),Math.round(e.z/CS),e.lv||0)))s*=.5;if(ct&&ct.t==='snare'&&!ct.cor)s*=Math.max(.25,.45-.1*(ct.rk||0));const go=((e.k==='spit'&&dist<d.range)||dist<d.r+.5||e.atk>0)?0:1;
  if(e.k==='spit'&&dist<30){// floaters: orbit at a shifting 6-12 range, sometimes reverse, juke sideways when the crosshair is on them
   if(e.orb==null){e.orb=Math.random()<.5?1:-1;e.pr=rnd(7,11);e.rt=rnd(2,4)}if((e.rt-=dt)<=0){e.rt=rnd(2,4);e.pr=rnd(6,12);if(Math.random()<.35)e.orb*=-1}
   const tx=-dz/dist*e.orb,tz=dx/dist*e.orb,rad=Math.max(-1,Math.min(1,(dist-e.pr)/3));let mx=dx/dist*rad+tx*.8,mz=dz/dist*rad+tz*.8;
   e.jc=(e.jc||0)-dt;if(e.jc<=0&&dot(norm([e.x-p.x,e.y-ph-.5,e.z-p.z]),fwd())>.985){e.jc=1.5;e.jk=.4;e.jd=Math.random()<.5?1:-1}
   if(e.jk>0){e.jk-=dt;mx+=tx*e.jd*3;mz+=tz*e.jd*3}const ml=Math.hypot(mx,mz)||1,v=s*2.6*Math.min(1,ml);e.x+=mx/ml*v*dt;e.z+=mz/ml*v*dt;
   const ty=ph+.6+Math.sin(e.ph*2.5)*.4;e.y+=(ty-e.y)*Math.min(1,dt*(e.y<-1?.9:2))}
  else if(d.fly){e.x+=dx/dist*s*go*dt;e.z+=dz/dist*s*go*dt;const ty=ph+(e.stuck>1.2?3:0)+(e.k==='boss'?1.8:.2)+Math.sin(e.ph*2.5)*.25;e.y+=(ty-e.y)*Math.min(1,dt*(e.y<-1?.9:2))}
  else if(e.climb===2){e.mt+=dt;e.ph+=dt*1.5;const k=Math.min(1,e.mt/e.md),yt=1.1+d.r*.5,s0=-(d.r+.1);let sp_,y;
   if(k<.6){const q=k/.6,qe=q*q*(3-2*q);sp_=s0+.25*qe;y=yt*qe}else{const q=(k-.6)/.4,qe=q*q*(3-2*q);sp_=s0+.25+(d.r*2+.65)*qe;y=yt+(d.r*.75-yt)*qe+Math.sin(Math.PI*q)*.5}
   e.x=e.bx+e.nx*sp_;e.z=e.bz+e.nz*sp_;e.y=(e.base||0)+y;if(k>=1){e.climb=false;e.y=(e.base||0)+d.r*.75;tone(110,.12,'triangle',.04,.6)}}
  else if(e.climb){e.y+=(d.sp*.25+1.5)*dt;e.ph+=dt;if(e.y>=(e.base||0)){e.climb=2;e.mt=0;e.md=e.k==='anchor'?3.2:e.k==='husk'?2.6:1.7;e.y=e.base||0;e.bx=e.x+e.nx*(d.r+.1);e.bz=e.z+e.nz*(d.r+.1);hiss(.6,.04,400)}}
  else{const gx=Math.round(e.x/CS),gz=Math.round(e.z/CS),hop=S.flow&&S.flow.get(gk(gx,gz,e.lv||0));let tx=dx,tz=dz;if(hop){const ax=hop[0]+(hop[0]-gx*CS)*.5,az=hop[1]+(hop[1]-gz*CS)*.5;tx=ax-e.x;tz=az-e.z}const tl=Math.hypot(tx,tz)||1;
   const mx=tx/tl*s*go*dt,mz=tz/tl*s*go*dt;if(e.k==='warden'&&(mx||mz)){const ta=Math.atan2(mx,mz);let da=ta-(e.fa||0);da=Math.atan2(Math.sin(da),Math.cos(da));e.fa=(e.fa||0)+Math.max(-1.1*dt,Math.min(1.1*dt,da))}const fy=e.y-d.r*.75,wk=(x,z)=>{const f=floorH(x,z,fy+.3);return f&&f.h>fy-1.4};if(wk(e.x+mx,e.z+mz)){e.x+=mx;e.z+=mz}else if(wk(e.x+mx,e.z))e.x+=mx;else if(wk(e.x,e.z+mz))e.z+=mz;
   const f2=floorH(e.x,e.z,fy+.3);if(!f2||f2.h<fy-1.4){e.y-=12*dt;if(e.y<-20)e.dead=true}else{e.lv=f2.lv;e.base=f2.lv*LH;const ty=f2.h+d.r*.75+Math.abs(Math.sin(e.ph*8))*.06;e.y+=(ty-e.y)*Math.min(1,dt*(f2.ramp?12:6))}}
  if(e.k==='spit'&&e.cd<=0&&dist<d.range+4&&e.y>(e.base||0)-1){const sv=sub([p.x,ph+.4,p.z],[e.x,e.y,e.z]),sl=Math.hypot(...sv);if(rayWalls([e.x,e.y,e.z],norm(sv),sl)<sl){e.cd=.4;continue}e.cd=rnd(2.6,3.6);const v=norm(sv);
   S.shots.push({x:e.x,y:e.y,z:e.z,vx:v[0]*11,vy:v[1]*11,vz:v[2]*11,life:5,dm:6,src:'floater shot'});tone(700,.15,'sine',.03,.4)}
  if(e.k==='anchor'&&!e.climb){e.ript-=dt;if(e.ript<=0){e.ript=6;const rs=S.rails.filter(w=>!(w.off>0)&&Math.abs((w.y0||0)-(e.base||0))<2).map(w=>[w,Math.hypot(w.cx-e.x,w.cz-e.z)]).filter(q=>q[1]<12).sort((a,b)=>a[1]-b[1]).slice(0,3);
   for(const[w]of rs){w.off=8;burst(w.cx,.8,w.cz,[.9,.4,.2],14,5)}if(rs.length){S.bsig=null;S.shake=Math.max(S.shake,.3);tone(70,.6,'sawtooth',.08,.5);hiss(.6,.2,600);toast('Rails torn down. Watch your footing.')}}}
  if(e.k==='boss'&&e.cd<=0&&e.y>-1){e.cd=3;const n=10+2*Math.max(0,S.bossN-1),o=rnd(0,1);for(let i=0;i<n;i++){const a=(i+o)/n*Math.PI*2;S.shots.push({x:e.x,y:e.y,z:e.z,vx:Math.cos(a)*11,vy:(ph-e.y)*.4,vz:Math.sin(a)*11,life:5,dm:7,src:'boss shot'})}
   const v=norm(sub([p.x,ph,p.z],[e.x,e.y,e.z]));S.shots.push({x:e.x,y:e.y,z:e.z,vx:v[0]*18,vy:v[1]*18,vz:v[2]*18,life:4,dm:7,src:'boss shot'});tone(240,.4,'square',.05,.3)}
  const inR=!e.climb&&dist<d.r+1.5&&Math.abs(ph-e.y)<d.r+1.2;e.lunge=Math.max(0,(e.lunge||0)-dt);
  if(e.atk>0){e.atk-=dt;if(e.atk<=0){e.lunge=.18;e.bite=1.1;if(inR){hurt(d.dmg*EDM(),0,e.x,e.z,'bite:'+e.k);if(S.mode!=='play')return}}}
  else if(inR&&e.bite<=0){e.atk=e.wind=(e.k==='husk'||isBoss(e))?.8:.5;tone(e.k==='husk'?90:180,.25,'sawtooth',.035,1.6)}}
 if(FRN%EK===0)for(let it=0;it<3;it++)for(let i=0;i<S.en.length;i++){const a=S.en[i],ra=EN[a.k].r;if(a.climb)continue;for(let j=i+1;j<S.en.length;j++){const b=S.en[j];if(b.climb||Math.abs(a.y-b.y)>3)continue;const dx=b.x-a.x,dz=b.z-a.z,m=ra+EN[b.k].r,dd=dx*dx+dz*dz;
  if(dd<m*m&&dd>1e-4){const d=Math.sqrt(dd),o=(m-d)/2/d;a.x-=dx*o;a.z-=dz*o;b.x+=dx*o;b.z+=dz*o}}}
 for(const s of S.shots){const st=Math.hypot(s.vx,s.vy,s.vz)*dt;if(rayWalls([s.x,s.y,s.z],norm([s.vx,s.vy,s.vz]),st)<st){s.life=0;burst(s.x,s.y,s.z,[1,.3,.45],4,3);continue}s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.life-=dt;if(Math.hypot(s.x-p.x,s.y-ph,s.z-p.z)<.9){s.life=0;hurt((s.dm||10)*EDM(),0,s.x-s.vx,s.z-s.vz,s.src||'shot');if(S.mode!=='play')return}}
 for(const c of S.cans.slice())if(c.fuse!=null){c.fuse-=dt;if(c.fuse<=0){explode(c);if(S.mode!=='play')return}}
 S.grenT-=dt;if(S.gren>=3)S.grenT=30;else if(S.grenT<=0){S.gren++;S.grenT=30}
 for(const n of S.nades){n.vy-=24*dt;const nx=n.x+n.vx*dt,nz=n.z+n.vz*dt;let hw=false;for(const w of S.walls)if(n.y<wTop(w,nx,nz)&&n.y>(w.ramp?wTop(w,nx,nz)-1.9:(w.y0||0)-.2)&&nx>w.x0-.15&&nx<w.x1+.15&&nz>w.z0-.15&&nz<w.z1+.15){hw=true;break}
  if(hw){n.vx*=-.4;n.vz*=-.4}else{n.x=nx;n.z=nz}n.y+=n.vy*dt;const nf=floorH(n.x,n.z,n.y);if(n.vy<0&&nf&&n.y<nf.h+.15&&n.y>nf.h-1){n.y=nf.h+.15;n.vy*=-.35;n.vx*=.6;n.vz*=.6;if(Math.abs(n.vy)>1)tone(900,.04,'square',.02)}
  for(const e of S.en)if(!e.dead&&Math.hypot(e.x-n.x,e.y-n.y,e.z-n.z)<EN[e.k].r+.3){n.t=0;break}
  n.t-=dt;if(n.t<=0||n.y<-25){n.done=1;if(n.y>-8)degauss(n)}}S.nades=S.nades.filter(n=>!n.done);
 for(const s of S.shots)for(const w of S.walls)if(s.y>(w.ramp?wTop(w,s.x,s.z)-1.9:(w.y0||0))&&s.y<wTop(w,s.x,s.z)&&s.x>w.x0&&s.x<w.x1&&s.z>w.z0&&s.z<w.z1){s.life=0;burst(s.x,s.y,s.z,[1,.3,.45],4,3);break}
 S.shots=S.shots.filter(s=>s.life>0);
 const mag=6*S.magnet;for(const o of S.orbs){o.life-=dt;const dx=p.x-o.x,dy=ph-o.y,dz=p.z-o.z,d=Math.hypot(dx,dy,dz)||1;
  const fo=floorH(o.x,o.z,o.y),s=d<mag?(1-d/mag)*30+6:(!fo||o.y-fo.h>3)?14:0;/* a shard counts as lying on a floor only just above it: drops over open air on an upper deck get pulled in too */if(s){o.x+=dx/d*s*dt;o.y+=dy/d*s*dt;o.z+=dz/d*s*dt}if(d<1.3){o.life=0;if(o.c){S.coins++;S.scrapIn++;sfx('pickup_scrap')||tone(1500+Math.random()*300,.04,'triangle',.02)}else{S.xp+=S.xpMul;sfx('pickup_shard')||tone(900+Math.random()*400,.05,'sine',.02)}}}
 S.orbs=S.orbs.filter(o=>o.life>0);
 S.near=null;
 for(const[k,t]of S.tiles){const[x,z]=k.split(',').map(Number),cx=t.px,cz=t.pz,f=1+.5*(t.rk||0),tm=S.dmgMul*S.turMul;
  if(t.cor){t.mt-=dt;if(t.mt<=0&&S.en.length<85){t.mt=8;const fl=[...Array(9).keys()].filter(i=>!t.L.g[i]),[wx,wz]=cellW(x,z,fl[Math.random()*fl.length|0]),m=mk('mite',wx,t.py+.45,wz);m.lv=t.lv||0;m.base=t.py;S.en.push(m)}continue}
  if(t.t==='vend'){const d=Math.hypot(p.x-cx,p.z-cz);if(d<3.5)S.near=t;else if(d>5)t.arm=1}
  if(t.t==='organ'){t.cd-=dt;if(t.cd<=0){t.cd=6;t.fire=S.time;for(const e of S.en)if(!e.dead&&e.y>t.py-2&&Math.hypot(e.x-cx,e.z-cz)<20)damage(e,50*tm);if(Math.hypot(p.x-cx,p.z-cz)<20)p.hp=Math.min(p.max,p.hp+5*(adjHas(t,'mend')?3:1));sfx('organ_chord',{x:cx,z:cz,r:1})||[262,330,392].forEach((f0,i)=>tone(f0,1.4,'sine',.05));S.lt.push({x:cx,y:t.py+3,z:cz,r:22,c:[.8,.5,.9],life:.8,max:.8})}}
  if(t.t==='rack'&&!t.open&&Math.hypot(p.x-cx,p.z-cz)<3){t.open=true;const ws=['pistol','scatter','rifle','lance'].filter(w=>!S.weapons.includes(w));if(ws.length){PERKS[ws[Math.random()*ws.length|0]].go();toast('Took the '+WEAP[S.weapons[S.wi]].name)}else{S.dmgMul+=.12;toast('Rack parts: +12% damage')}sfx('crate_open',{r:1.25})||tone(500,.3,'square',.05,1.5);burst(cx,1,cz,TILES.rack.ac,20,5)}
  if(t.t==='cache'&&!t.open&&Math.hypot(p.x-cx,p.z-cz)<3.2){t.open=true;const n=8*(1+(t.rk||0));for(let i=0;i<n;i++)S.orbs.push({x:cx+rnd(-1,1),y:t.py+1.2,z:cz+rnd(-1,1),life:30,c:1});
   for(let i=0;i<4;i++)S.orbs.push({x:cx+rnd(-1,1),y:t.py+1.2,z:cz+rnd(-1,1),life:30});p.hp=Math.min(p.max,p.hp+15);burst(cx,1,cz,TILES.cache.ac,30,6);sfx('crate_open')||tone(600,.3,'triangle',.06,2);toast(S.gren<3?'Dead drop opened · +1 Degausser':'Dead drop opened');S.gren=Math.min(3,S.gren+1);buildWalls()}
  if(t.t==='beam'){const o=[cx,t.py+1.7,cz],los=g=>{const v=sub([g.x,g.y,g.z],o),l=Math.hypot(...v);return l<26&&rayWalls(o,norm(v),l)>=l-.5};let g=t.tg;
   if(!g||g.dead||g.y<(g.base||0)-1||!los(g)){g=null;let bd=26;for(const e of S.en){if(e.dead||e.y<(e.base||0)-1)continue;const d=Math.hypot(e.x-cx,e.z-cz);if(d<bd&&los(e)){bd=d;g=e}}}t.tg=g;
   if(t.adj&&t.adj.has('amp')&&Math.hypot(p.x-cx,p.z-cz)<5&&Math.abs(p.y-t.py)<3){p.hp-=4*dt;S.dmgBy['arc lamp burn']=(S.dmgBy['arc lamp burn']||0)+4*dt;S.lastHit='arc lamp burn';S.hurtT=Math.max(S.hurtT,.1);if(p.hp<=0){hurt(0,1);if(S.mode!=='play')return}}
   if(g){damage(g,40*f*tm*dt*(adjHas(t,'amp')?1.6:1));S.lines.push({a:o,b:[g.x,g.y,g.z],c:TILES.beam.ac,life:.03,max:.03});t.hum=(t.hum||0)-dt;if(t.hum<=0){t.hum=.3;tone(200,.3,'sawtooth',.008)}}continue}
  if(t.t==='tower'){t.cd-=dt;if(t.cd>0)continue;const o=[cx,t.py+9.4,cz];let best=null,bd=40;for(const e of S.en){if(e.dead||e.y<(e.base||0)-1)continue;const d=Math.hypot(e.x-cx,e.z-cz);if(d<bd){bd=d;best=e}}
   if(best){t.cd=adjHas(t,'tower')?.55:1.1;damage(best,60*tm*(adjHas(t,'amp')?1.6:1));S.lines.push({a:o,b:[best.x,best.y,best.z],c:[1,1,1],life:.12,max:.12});sfx('shock',{x:cx,z:cz,r:1.4})||tone(1400,.15,'square',.02,.3)}else t.cd=.2;continue}
  if(t.t==='pulse'){t.cd-=dt;if(t.cd<=0){t.cd=3;t.fire=S.time;let h=0;for(const e of S.en)if(!e.dead&&Math.abs(e.x-x*T)<T/2+2*(t.rk||0)&&Math.abs(e.z-z*T)<T/2+2*(t.rk||0)&&e.y>t.py-2&&e.y<t.py+6){const po=[e.x,t.py+.5,e.z],pv=sub([e.x,e.y,e.z],po),pl=Math.hypot(...pv);if(rayWalls(po,norm(pv),pl)<pl-EN[e.k].r)continue;damage(e,38*f*tm*(adjHas(t,'snare')?1.5:1));h++}for(const c of S.cans)if(c.fuse==null&&Math.abs(c.x-x*T)<T/2+(adjHas(t,'cache')?T:0)&&Math.abs(c.z-z*T)<T/2+(adjHas(t,'cache')?T:0))c.fuse=.2;if(h)sfx('shock',{x:cx,z:cz})||hiss(.3,.1,300)}continue}
  if(t.t!=='sentry')continue;t.cd-=dt;if(t.cd>0)continue;const o=[cx,t.py+2.3,cz];
  let best=null,bd=30;for(const e of S.en){if(e.dead||e.y<(e.base||0)-1)continue;const d=Math.hypot(e.x-o[0],e.y-o[1],e.z-o[2]);if(d<bd&&rayWalls(o,norm(sub([e.x,e.y,e.z],o)),d)>=d){bd=d;best=e}}
  if(best){t.cd=.5/(1+.25*(t.rk||0))/(adjHas(t,'sentry')?1.3:1);t.aim=Math.atan2(best.x-o[0],best.z-o[2]);S.lines.push({a:o,b:[best.x,best.y,best.z],c:TILES.sentry.ac,life:.08,max:.08});damage(best,15*f*tm);sfx('tuner',{x:cx,z:cz,v:.35,r:1.3})||tone(880,.05,'square',.015,.5)}else t.cd=.15}
 for(const e of S.en){const r=EN[e.k].r;if(e.climb||Math.abs(ph-e.y)>r+1.2)continue;const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz),m=r+.5;
  if(d<m){if(d>1e-4){e.x=p.x+dx/d*m;e.z=p.z+dz/d*m}else e.x=p.x+m}}
 for(const e of S.en){if(isBoss(e)&&e.k==='boss'||e.climb||e.y<(e.base||0)-1){e.stuck=Math.max(0,(e.stuck||0)-dt);continue}if(pushOut(e,EN[e.k].r,null,e.y-EN[e.k].r*.6))e.stuck=(e.stuck||0)+dt;else e.stuck=Math.max(0,(e.stuck||0)-dt*.5)}
 S.en=S.en.filter(e=>!e.dead);
 for(const f of S.fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vy-=(f.g==null?14:f.g)*dt;f.life-=dt}S.fx=S.fx.filter(f=>f.life>0);{const cap=Q>=2?300:600;if(S.fx.length>cap)S.fx.splice(0,S.fx.length-cap)}
 if(S.near&&S.near.arm!==0&&!S.near.cor){S.near.arm=0;openShop(S.near);return}// booths open on approach; re-arm after walking 5 away
 itemsUpdate(dt);
 if(S.xp>=S.need)levelUp();
}

