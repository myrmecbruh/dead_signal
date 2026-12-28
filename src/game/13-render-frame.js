/* an arrow lying flat at an edge point (x,z), pointing along (ux,uz): shaft plus two head bars, gently pulsing inward */
function arw(x,y,z,ux,uz,c,t){const ry=Math.atan2(-uz,ux),o=.25*Math.sin(t*5),bx=x+ux*(1.1+o),bz=z+uz*(1.1+o);box(bx,y,bz,1.9,.25,.42,ry,Z3,c,.8);const hx=bx+ux*.95,hz=bz+uz*.95;for(const sd of[-1,1]){const a=ry+sd*2.4;box(hx-Math.cos(a)*-.55,y,hz+Math.sin(a)*-.55,1.2,.25,.42,a,Z3,c,.8)}}
/* enemies are clouds of camera-facing static; eyes = tier */
const TIER={mite:1,spit:2,split:2,mole:2,husk:3,warden:3,anchor:5,boss:5};let SDN=0;
const SHAPE={mite:[1.15,.8,.55,0],split:[1,.95,.8,0],mole:[1.25,.75,.45,-.1],husk:[.85,1,1.4,.2],warden:[1,1.05,.9,0],spit:[.9,.9,.9,0],anchor:[1.35,1.1,.75,0],boss:[1,1,1,0]};// forward, side, up radii and centre lift, in units of r
const NP={mite:40,split:50,mole:44,husk:70,warden:60,spit:48,anchor:140,boss:200},TVB=[[.9,.9,.9],[.9,.9,.2],[.2,.9,.9],[.2,.9,.2],[.9,.2,.9],[.9,.2,.2],[.2,.2,.9]];
const h1=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const PQ=[[],[],[],[]],EQ=[[],[],[],[]];// PQ: this frame; EQ: enemy static, rebuilt every EK frames
function pt(k,x,y,z,sz,c){PQ[k].push(x,y,z,c[0],c[1],c[2],sz)}
function ept(k,x,y,z,sz,c){EQ[k].push(x,y,z,c[0],c[1],c[2],sz)}
/* soft scanline spotlight rising from below an edge: centre x,z, tangent tx,tz, width w, from y0 up to y1, strength k */
function spot(x,z,tx,tz,w,y0,y1,k){const c=THR(),nc=Math.max(2,Math.round(w/.8));for(let i=0;i<nc;i++){const o=(i/(nc-1)-.5)*w;for(let y=y0;y<=y1;y+=.9){const f=k*Math.pow(1-(y-y0)/(y1-y0+.01),1.3);if(f>.02)pt(3,x+tx*o,y,z+tz*o,2.3,scl(c,f))}}}
function flushPts(eye,t){if(!PQ[0].length&&!PQ[1].length&&!PQ[3].length&&!EQ[0].length){PQ[2].length=0;return}
 gl.useProgram(pp);gl.uniformMatrix4fv(PU.VP,false,PVP);gl.uniform3fv(PU.eye,eye);gl.uniform1f(PU.fogD,PFD);gl.uniform1f(PU.uS,proj[5]*H*.5);gl.uniform1f(PU.uMax,PMAX);gl.uniform3fv(PU.fogC,FOG);gl.uniform1f(PU.t,Math.floor(t*12));
 gl.enable(gl.BLEND);gl.depthMask(false);gl.bindBuffer(gl.ARRAY_BUFFER,PB);for(const k of['p','c','s'])gl.enableVertexAttribArray(pA[k]);
 for(const k of[2,0,3,1]){const a=EQ[k].length?PQ[k].concat(EQ[k]):PQ[k].slice();PQ[k].length=0;if(!a.length)continue;gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STREAM_DRAW);gl.vertexAttribPointer(pA.p,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(pA.c,3,gl.FLOAT,false,28,12);gl.vertexAttribPointer(pA.s,1,gl.FLOAT,false,28,24);
  if(k===1||k===3)gl.blendFunc(gl.ONE,gl.ONE);else gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(PU.K,k);gl.drawArrays(gl.POINTS,0,a.length/7);DC++}
 for(const k of['p','c','s'])gl.disableVertexAttribArray(pA[k]);gl.depthMask(true);gl.disable(gl.BLEND);gl.useProgram(pr);bindCube();gl.vertexAttrib3f(aC,0,0,0);gl.vertexAttrib3f(aE,0,0,0)}
/* Wyatt fork: per-type animation. f stride speed, bob height, sway side-to-side, sq squash, lean forward, legs (flickering leg streaks), tend (hanging tendrils) */
const ANIM={mite:{f:14,bob:.14,sway:0,sq:.1,legs:6,lean:.25},split:{f:9,bob:.1,sway:.1,sq:.18,legs:6,lean:.15},husk:{f:3.2,bob:.12,sway:.18,sq:.08,legs:4,lean:.1},
 warden:{f:7,bob:.08,sway:.04,sq:.05,legs:4,lean:.05},mole:{f:10,bob:.06,sway:.05,sq:.12,legs:4,lean:.35},spit:{f:5,bob:.25,sway:.1,sq:.14,tend:3},
 anchor:{f:2,bob:.08,sway:.12,sq:.06,legs:8,lean:.05},boss:{f:1.5,bob:.15,sway:.06,sq:.1,tend:5}};
function drawStatic(e,t,eye){const d=EN[e.k],sh=SHAPE[e.k]||[1,1,1,0],R=d.r*(e.k==='boss'?1.6:1),A=Object.assign({f:4,bob:.1,sway:0,sq:0,lean:0,legs:0,tend:0},ANIM[e.k]);if(e.sd==null)e.sd=++SDN;
 const ry=Math.atan2(S.pl.x-e.x,S.pl.z-e.z),fx=Math.sin(ry),fz=Math.cos(ry),rx=fz,rz=-fx,C=CLR;
 const ph=e.ph*A.f,fly=!!d.fly,ground=!e.climb&&!fly&&e.y<3,sn=Math.abs(Math.sin(ph)),bob=(fly?Math.sin(ph):sn)*A.bob*R,sway=Math.sin(ph*.5)*A.sway*R,sqy=1-A.sq*sn,sqx=1+A.sq*.5*sn;
 const wk=e.atk>0?1-e.atk/e.wind:0,hit=e.hit>0,cy=e.y+sh[3]*d.r+bob,sq=1-wk*.25,thr=THR(),m=.28+.5*C,tint=[1-m+m*d.col[0],1-m+m*d.col[1],1-m+m*d.col[2]],n=NP[e.k]||20;
 const Wp=(lx,ly,lz)=>[e.x+fx*lx+rx*lz,cy+ly,e.z+fz*lx+rz*lz];
 // dark core so overlapping clouds read as separate bodies, plus a dark blot on the floor under grounded static
 {const q=Wp(0,0,0);ept(2,q[0],q[1],q[2],R*2.1*(sh[0]+sh[1])/2*sq,Z3);if(ground)ept(2,e.x,.06,e.z,R*1.9,Z3)}
 for(let i=0;i<n*(EK>=3?.6:1);i++){const s0=e.sd*97+i*13,u=h1(s0),v=h1(s0+1),w=h1(s0+2),q=h1(s0+3);if(Math.random()<.06*(1-C))continue;
  const a=u*6.283+t*(.6+q*1.4)*(i%2?1:-1)*(1-.5*C),z=v*2-1,rr=Math.cbrt(.25+.75*w),ring=Math.sqrt(1-z*z)*rr,shed=i%4===0?((t*(.5+q)+u)%1)*(1-.7*C):0,out=(1+shed*.7)*R*sq,j=d.r*.08*(1-.7*C);
  let lx=Math.cos(a)*ring*sh[0]*out*sqx+rnd(-j,j),lz=Math.sin(a)*ring*sh[1]*out*sqx+rnd(-j,j),ly=z*rr*sh[2]*out*sqy+rnd(-j,j);lx+=ly*A.lean;lz+=sway*(ly/R+.5);
  const g=C?Math.random()*(1-.6*C)+.45*C:Math.random(),sz=R*(.3+.28*w)*(1-shed*.6)*(1-.25*C);
  const c=hit?[1,1,1]:wk>.5&&Math.random()<wk?scl(thr,.6):e.k==='boss'&&i%3===0?scl(TVB[i%7],.4+.5*g):scl(tint,.16+.6*g*g),P=Wp(lx,ly,lz);
  ept(0,P[0],P[1],P[2],sz,c)}
 const lc=scl(tint,.32+.2*C);
 if(A.legs&&ground){const nl=A.legs,hy=-R*sh[2]*.45*sqy,gy=-(cy-.05);for(let j=0;j<nl;j++){const side=j%2?1:-1,row=j>>1,rows=nl/2,al=(rows>1?row/(rows-1)-.5:0)*R*sh[0]*1.3,p=ph+row*2.1+(side>0?Math.PI:0),lift=Math.max(0,Math.sin(p))*.3*R,ff=Math.cos(p)*.3*R;
  for(let k=1;k<=3;k++){const f=k/3,P=Wp(al+ff*f,hy+(gy+lift-hy)*f,side*R*sh[1]*(.7+.45*f));ept(0,P[0],P[1],P[2],R*(.2-.04*k),lc)}}}
 if(A.tend){for(let j=0;j<A.tend;j++){const a=j/A.tend*6.283+t*.3;for(let k=1;k<=5;k++){const sw=Math.sin(t*3+j+k*.6)*.22*R*k/5,P=Wp(Math.cos(a)*R*.45+sw,-R*sh[2]*.55-k*.32*R,Math.sin(a)*R*.45);ept(0,P[0],P[1],P[2],R*.15*(1-k/7),lc)}}}
 const ne=TIER[e.k]||1,es=R*(.2+.03*(5-ne)),bl=((t*.37+e.sd*.61)%4)<.08?.15:1,ec=scl(thr,1+wk*.8),fr=sh[0]*R*.92*sq,up0=sh[2]*R*.25+(e.k==='warden'?R*.95:0);
 /* 1 eye centred, 2 side by side, 3+ evenly spaced on a circle (first eye at the top) */
 const rr=ne<3?es*.95:es*1.05/Math.sin(Math.PI/ne);
 for(let i=0;i<ne;i++){const ang=ne===1?0:ne===2?(i?0:Math.PI):-Math.PI/2+i*2*Math.PI/ne,o=ne===1?0:Math.cos(ang)*rr,up=up0-(ne<3?0:Math.sin(ang)*rr),ex=e.x+fx*fr+rx*o,ez=e.z+fz*fr+rz*o;
  ept(2,ex,cy+up,ez,es*2.4,Z3);ept(1,ex+fx*.05,cy+up,ez+fz*.05,es*2.2,scl(ec,bl))}}
function render(now){
 DC=0;gl.viewport(0,0,W,H);gl.clearColor(...FOG,1);gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 bindCube();const t=now/1000,sk=S.shake*(LOWSHK?.25:1),ovm=S.mode==='place'||S.mode==='build',dm=S.mode==='demo';let eye;
 if(dm){const a=t*.07;eye=[Math.cos(a)*34,15+Math.sin(t*.13)*3,Math.sin(a)*34];gl.uniformMatrix4fv(U.VP,false,PVP=mul(proj,look(eye,[0,0,0],[0,1,0])));gl.uniform1f(U.fogD,.014)}else
 if(ovm){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const vd0=S.bdeck||0,pts=[...S.tiles.entries()].filter(([,tl])=>(tl.lv||0)===vd0).map(([k])=>k.split(',').map(Number)).concat((S.cands||[]).map(c=>[c.x,c.z]));
  for(const[x,z]of pts){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  const k=Math.tan(.625),ex=((x1-x0)+1.6)*T/2,ez=((z1-z0)+1.6)*T/2,bm=S.mode==='build',h=Math.max(24,ez/k,ex/(k*W/H))*(bm?(H/W<.6?1.7:1.45):1),cx=(x0+x1)/2*T,cz=(z0+z1)/2*T+(bm?h*k*(H/W<.6?.4:.38):0)+((S.pan||[0,0])[1]),cx2=cx+((S.pan||[0,0])[0]);// build view: pull back and lift the board above the build panel; drag pans (S.pan)
  S.ov={cx:cx2,cz,h};eye=[cx2,h+vd0*LH,cz];gl.uniformMatrix4fv(U.VP,false,PVP=mul(proj,look(eye,[cx2,vd0*LH,cz],[0,0,-1])));gl.uniform1f(U.fogD,.004)}
 else{eye=add(eyePos(),[rnd(-sk,sk)*.4,rnd(-sk,sk)*.4,rnd(-sk,sk)*.4]);VPM=mul(proj,look(eye,add(eye,fwd()),[0,1,0]));gl.uniformMatrix4fv(U.VP,false,PVP=VPM);gl.uniform1f(U.fogD,.026)}gl.uniform1f(U.uTx,TEXOK);
 gl.uniform3fv(U.eye,eye);gl.uniform3fv(U.fogC,FOG);gl.uniform1f(U.t,Math.floor(t*12));CULL=ovm||dm?0:Q>=3?60*60:95*95;CX=eye[0];CZ=eye[2];gl.uniform1f(U.amb,ovm?.45:dm?.2:AMB);setLights(dm?[0,4,0]:eye,!ovm);
 for(let i=0;i<36;i++){const a=i*2.39996+t*.004,rr=78+(i*37%60),y=-26+(i*13%46)+Math.sin(t*.25+i)*2,x=Math.cos(a)*rr+S.pl.x*.3,z=Math.sin(a)*rr+S.pl.z*.3,ry=t*.05*(i%2?1:-1)+i,k=i%4;
  if(k===0){box(x,y,z,3,2.4,2.4,ry,[.2,.19,.18]);box(x+Math.sin(ry)*1.22,y+.1,z+Math.cos(ry)*1.22,2.3,1.7,.05,ry,Z3,scl([.35,.55,.6],.2+.3*Math.random()))}
  else if(k===1){box(x,y,z,1.6,4,1.8,ry,[.22,.24,.21]);for(let d=0;d<3;d++)box(x+Math.sin(ry)*.92,y+1.2-d*1.2,z+Math.cos(ry)*.92,1.2,.12,.05,ry,[.4,.4,.36])}
  else if(k===2){box(x,y,z,5,.5,5,ry,[.2,.2,.19]);box(x,y+.3,z,4.6,.1,.3,ry,Z3,[.25,.22,.08])}
  else{box(x,y,z,.5,6,.5,ry,[.24,.24,.24]);box(x,y+3.2,z,1.4,.3,.6,ry,Z3,scl([.9,.7,.35],.5+.3*Math.sin(t*3+i)))}}
 {const stat=q=>BATCH&&S.time-q.born>1.3,sig=[...S.tiles.values()].filter(stat).length+'c'+[...S.tiles.values()].filter(q=>q.cor).length+'|'+S.walls.length+'|'+S.segs.length+'|'+S.rails.length+'|'+S.cans.length;if(sig!==S.bsig){S.bsig=sig;buildBatch(t,stat)}const vd=S.bdeck||0,hide=tl=>ovm&&(tl.lv||0)>vd;/* overhead views show only your deck and below */if(S.bN&&!ovm)drawBatch();
  for(const[k,tl]of S.tiles){if(hide(tl))continue;BM=!ovm&&stat(tl)?2:0;YOFF=(tl.lv||0)*LH;drawTile(k,tl,t)}for(const q of S.segs){if(hide(q.tl))continue;BM=!ovm&&stat(q.tl)?2:0;YOFF=(q.lv||0)*LH;drawSeg(q)}for(const w of S.walls){if(hide(w.tl))continue;BM=!ovm&&w.tl.born!=null&&stat(w.tl)?2:0;YOFF=w.y0||0;drawWall(w)}for(const w of S.rails){if(hide(w.tl))continue;BM=!ovm&&stat(w.tl)&&!(w.off>0)?2:0;YOFF=w.y0||0;drawRail(w)}BM=0;YOFF=0}
 for(const fl of S.fields)for(let q=0;q<10;q++){const a=q/10*Math.PI*2+t;box(fl.x+Math.cos(a)*4.5,.15,fl.z+Math.sin(a)*4.5,.3,.1,.3,a,Z3,scl([.4,.8,1],Math.min(1,fl.t)*.6))}
 for(const c of S.cracks){const k=1-c.t/1.6;for(let q=0;q<5;q++){const a=q*1.257+c.x;box(c.x+Math.cos(a)*k*1.3,.02,c.z+Math.sin(a)*k*1.3,.12+k*.9,.03,.12,a,[.05,.04,.04],scl([.9,.35,.15],k*.5))}if(Math.random()<.3)S.fx.push({x:c.x+rnd(-1,1),y:.2,z:c.z+rnd(-1,1),vx:0,vy:rnd(1,2.5),vz:0,life:.6,c:[.4,.35,.3],s:.15,g:2})}
 for(const b of S.breaches){const s=b.s;spot(s.x-s.nx*.7,s.z-s.nz*.7,-s.nz,s.nx,CS-.6,-7,3.2,1.1+.4*Math.sin(t*5))}
 for(const c of S.cans){YOFF=(c.lv||0)*LH;const lit=c.fuse!=null,fl=lit&&Math.sin(t*40)>0,body=fl?[1,.9,.6]:[.62,.1,.08],bl=Math.sin(t*5+c.x*3)>.3;// explosive barrel: octagonal drum, hazard band, blinking warning light
  for(const r of[0,.785])box(c.x,.6,c.z,.82,1.2,.82,r,body,lit?[.8,.3,.05]:Z3);for(const y of[.18,1.02])for(const r of[0,.785])box(c.x,y,c.z,.88,.06,.88,r,[.25,.08,.06]);
  for(const r of[0,.785])box(c.x,.68,c.z,.86,.2,.86,r,[.1,.1,.08],Z3);for(let i=0;i<8;i++){const a=i*.785+.39;box(c.x+Math.sin(a)*.47,.68,c.z+Math.cos(a)*.47,.18,.22,.05,a,[.1,.09,.02],[.95,.75,.08])}
  box(c.x,1.27,c.z,.14,.12,.14,0,Z3,lit||bl?[1,.1,.12]:[.15,.02,.02])}YOFF=0;
 for(const e of S.en)if(e.climb===true&&e.y>-9){const r=EN[e.k].r;spot(e.x,e.z,-e.nz,e.nx,r*2,e.y-1,2.6,.45+.9*Math.max(0,1+e.y/9))}
 if(ovm){const p=S.pl;box(p.x,p.y+1,p.z,.9,2,.9,0,Z3,[.36,.88,.9]);box(p.x-Math.sin(S.yaw)*.9,p.y+1.8,p.z-Math.cos(S.yaw)*.9,.4,.4,.4,0,Z3,[.36,.88,.9])}
 const BARS=[[.9,.9,.9],[.9,.9,.2],[.2,.9,.9],[.2,.9,.2],[.9,.2,.9],[.9,.2,.2],[.2,.2,.9]];
 for(const o of S.orbs)box(o.x,o.y+Math.sin(t*4+o.x)*.1,o.z,o.c?.18:.22,o.c?.28:.22,o.c?.06:.22,t*3+o.z,Z3,o.c?[1,.82,.25]:[.3,.9,.95]);
 const reb=S.mode==='place'?!EQ[0].length:(FRN++)%EK===0;if(reb)for(const q of EQ)q.length=0;// enemies redraw every EK frames (adaptive, see perfCtl)
 for(const e of S.en){const r=EN[e.k].r,ry=Math.atan2(S.pl.x-e.x,S.pl.z-e.z),fx0=Math.sin(ry),fz0=Math.cos(ry),wk0=e.atk>0?1-e.atk/e.wind:0,off=e.atk>0?-wk0*.4:(e.lunge||0)>0?.7*e.lunge/.18:0,_x=e.x,_y=e.y,_z=e.z;e.x+=fx0*off;e.z+=fz0*off;e.y+=wk0*.3;
  if(reb)drawStatic(e,t,eye);
  if(e.k==='warden'&&(e.sh==null||e.sh>0)){const fa=e.fa||0;box(e.x+Math.sin(fa)*r*1.05,e.y+r*.25,e.z+Math.cos(fa)*r*1.05,r*1.8,r*1.5,.12,fa,[.2,.35,.42],scl([.4,.85,1],.35+.25*Math.sin(t*6)))}
  e.x=_x;e.y=_y;e.z=_z}
 for(const s of S.shots)box(s.x,s.y,s.z,.35,.35,.35,t*8,Z3,[1,.3,.45]);
 itemsRender(t);YOFF=0;mflush();
 for(const n of S.nades){const bl=n.t<.4&&Math.sin(t*50)>0,ry=t*6,c=Math.cos(ry),s2=Math.sin(ry);// Degausser: a spinning tube of test-pattern colour bars, strobing before it goes off
  for(let i=0;i<7;i++){const o=(i-3)*.046;box(n.x+c*o,n.y+.15,n.z-s2*o,.046,.3,.14,ry,Z3,scl(TVB[i],bl?1.4:.8))}box(n.x,n.y-.02,n.z,.36,.05,.17,ry,[.12,.12,.12]);box(n.x,n.y+.32,n.z,.36,.05,.17,ry,[.12,.12,.12])}
 PFD=dm?.014:ovm?.004:.026;
 if(S.skyT>0&&!ovm){const k=Math.min(1,S.skyT);for(let i=0;i<300;i++){const u=h1(i*7.1),v=h1(i*3.3),w=h1(i*1.7);pt(0,eye[0]+(u-.5)*14,eye[1]-9+((((w*18+(S.skyDir||1)*t*(18+w*10))%18)+18)%18),eye[2]+(v-.5)*14,.16+.2*v,scl([.95,.95,1],.75*k+.35*Math.random()))}}// TV snow rushing past while you fall
 for(const p of S.fx)box(p.x,p.y,p.z,p.s,p.s,p.s,p.life*9,Z3,scl(p.c,Math.min(1,p.life*2)));
 flushPts(eye,t);
 buildOverlay(t);
 if(S.mode==='place'&&S.cands){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);const ac=TILES[S.placing].ac;
  const DY=(S.bdeck||0)*LH;for(const c of S.cands)if(c!==S.sel)box(c.x*T,DY-.4,c.z*T,T-.4,.3,T-.4,0,Z3,scl(ac,.1),.2);
  {const pc=new Set();if(S.sel&&S.L)for(let i=0;i<9;i++)if(!S.L.g[i]){const[r,c]=rc(i);pc.add(gk(3*S.sel.x+c-1,3*S.sel.z+r-1,S.bdeck||0))}
   /* walls stand out in orange; static entry points are red arrows pointing in (teal bar when this plate would seal one) */
   for(const w of S.walls)if(!w.prop&&!w.stairSide&&!w.stairEnd&&!w.spire&&Math.abs((w.y0||0)-DY)<.1)box((w.x0+w.x1)/2,DY+(w.h||WH)+.08,(w.z0+w.z1)/2,w.x1-w.x0+.15,.16,w.z1-w.z0+.15,0,Z3,[1,.42,.2],.9);
   for(const sg of S.segs)if((sg.ch||sg.hot||sg.ent)&&(sg.lv||0)===(S.bdeck||0)){const sealed=sg.ent&&pc.has(gk(Math.round((sg.x-sg.nx*CS/2)/CS),Math.round((sg.z-sg.nz*CS/2)/CS),sg.lv||0));if(sealed)box(sg.x-sg.nx*.4,DY+.5,sg.z-sg.nz*.4,sg.nx?.5:CS,.3,sg.nx?CS:.5,0,Z3,[.3,.9,.95],.5);else arw(sg.x,DY+.6,sg.z,sg.nx,sg.nz,sg.hot?[1,.4,.1]:THR(),t)}
   if(S.sel&&S.L)for(const[i,dx,dz]of S.L.en||[]){const[wx,wz]=cellW(S.sel.x,S.sel.z,i),[r,c]=rc(i),cov=S.cells.has(gk(3*S.sel.x+c-1+dx,3*S.sel.z+r-1+dz,S.bdeck||0));if(cov)box(wx+dx*(CS/2-.3),DY+.7,wz+dz*(CS/2-.3),dx?.5:CS-.4,.5,dx?CS-.4:.5,0,Z3,[.3,.9,.95],.7);else arw(wx+dx*CS/2,DY+.8,wz+dz*CS/2,-dx,-dz,THR(),t)}}
  if(S.sel&&S.L){const ok=S.selOk,gc=ok?ac:[1,.15,.2],L=S.L;for(let i=0;i<9;i++){if(L.g[i])continue;const[wx,wz]=cellW(S.sel.x,S.sel.z,i);box(wx,DY-.4,wz,CS-.3,.9,CS-.3,0,Z3,scl(gc,.45+.2*Math.sin(t*8)),.6);if(i===L.pc&&!PADS.includes(S.placing))box(wx,DY+1.2,wz,1.2,2.4,1.2,0,Z3,scl(gc,.6),.6)}
   for(const[a,b]of L.wl){const[ax,az]=cellW(S.sel.x,S.sel.z,ri(...a)),[bx,bz]=cellW(S.sel.x,S.sel.z,ri(...b)),hz=a[1]===b[1];box((ax+bx)/2,DY+WH/2,(az+bz)/2,hz?CS:WT,WH,hz?WT:CS,0,Z3,ok?[1,.42,.2]:scl(gc,.7),.75)}
   for(const i of L.cn){const[wx,wz]=cellW(S.sel.x,S.sel.z,i);box(wx,DY+.6,wz,.9,1.2,.9,0,Z3,[1,.4,.1],.5)}
   for(let q=0;q<(S.rk||0);q++)box(S.sel.x*T-T/2+1.5+q*1.2,DY+1.5,S.sel.z*T-T/2+1.5,.8,.8,.8,t,Z3,[1,.85,.3],.8);
   const nm=TILES[S.placing].name;const cmb=[];for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const nb=S.tiles.get(key(S.sel.x+dx,S.sel.z+dz,S.bdeck||0));if(nb)for(const[a,b,txt]of COMBOS)if((S.placing===a&&nb.t===b)||(S.placing===b&&nb.t===a)){const n=txt.split(':')[0];if(!cmb.includes(n))cmb.push(n)}}
   $('hint').firstChild.textContent=(S.selOk?'':'BLOCKED · ')+nm.toUpperCase()+(RANKED.includes(S.placing)?' +'+(S.rk||0):'')+(cmb.length?' · COMBO: '+cmb.join(', ').toUpperCase():'')+(TOUCH?' · TAP A SLOT, THEN PLACE':' · CLICK TO PLACE · R ROTATES · RED = STATIC ENTRY · TEAL = SEALED BY THIS PLATE')}
  gl.depthMask(true);gl.disable(gl.BLEND)}
 if(S.lines.length){let n=0;for(const l of S.lines){if(n>=588)break;LB.set(l.a,n);LB.set(l.b,n+3);n+=6}
  gl.bindBuffer(gl.ARRAY_BUFFER,lb);gl.bufferData(gl.ARRAY_BUFFER,LB.subarray(0,n),gl.DYNAMIC_DRAW);gl.vertexAttribPointer(aP,3,gl.FLOAT,false,0,0);
  gl.disableVertexAttribArray(aN);gl.vertexAttrib3f(aN,0,1,0);MM.fill(0);MM[0]=MM[5]=MM[10]=MM[15]=1;gl.uniformMatrix4fv(U.M,false,MM);gl.uniform3fv(U.C,Z3);gl.uniform1f(U.A,1);
  for(let i=0;i<S.lines.length&&i<98;i++){gl.uniform3fv(U.E,S.lines[i].c);gl.drawArrays(gl.LINES,i*2,2)}bindCube()}
 if(ovm||dm)return;
 CULL=0;
 // viewmodel
 gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(U.VP,false,new Float32Array(proj));gl.uniform3fv(U.eye,Z3);gl.uniform1f(U.fogD,0);gl.uniform1f(U.amb,.5);gl.uniform1f(U.NL,0);
 const wk=S.weapons[S.wi],wc=WEAP[wk].col,bx=.3+Math.cos(S.bob)*.012,by=-.3+Math.abs(Math.sin(S.bob))*.015-S.recoil*.3,bz=-.7+S.recoil;
 box(bx+.04,by-.16,bz+.42,.13,.13,.55,.12,[.27,.25,.24]);box(bx+.01,by-.13,bz+.17,.12,.14,.14,0,[.42,.34,.3]);const gx=bx,gy=by-.05,gz=bz+.14,kick=S.recoil*.7,wm=(n,o)=>mdl(n,gx,gy,gz,0,Object.assign({xr:kick,s:.88},o));// models: origin at the grip
 if(wk==='blade'){const sw=S.swing>0,SW=SWING[S.swK||0],k=sw?1-S.swing/(S.swD||.25):0,E=u=>u<.12?-.12*Math.sin(u/.12*Math.PI/2):1-Math.pow(1-(u-.12)/.88,3),
   ang=u=>{if(!sw)return[-.3,.2];const e=E(u);return[SW.a[0]+(SW.a[1]-SW.a[0])*e,SW.b[0]+(SW.b[1]-SW.b[0])*e]},px=bx-.02,py=by+.02,pz=bz+.3-(sw?.14*Math.sin(Math.PI*k):0),
   tip=(a,b,L)=>[px-Math.sin(a)*Math.cos(b)*L,py+Math.sin(b)*L,pz-Math.cos(a)*Math.cos(b)*L];
  const[a,b]=ang(k);if(MODELS)mdl('w_breaker',px,py,pz,a,{xr:b,s:1.35,e:sw?1.7:.7+.4*Math.sin(t*9)});else for(let j=1;j<=12;j++){const q=tip(a,b,.95*j/12);box(q[0],q[1],q[2],.065,.065,.065,a,[.5,.48,.46])}
  const h=tip(a,b,.98);if(!MODELS)box(h[0],h[1],h[2],.2,.2,.2,a,[.2,.3,.35],scl(wc,sw?1.1:.5+.4*Math.sin(t*9)));
  if(sw)for(let q=1;q<=9;q++){const u=k-q*.035;if(u<=0)break;const[a2,b2]=ang(u),h2=tip(a2,b2,.98),f=1-q/10;box(h2[0],h2[1],h2[2],.16*f,.16*f,.16*f,a2,Z3,scl(wc,.9*f))}
  if(!MODELS)box(px,py-.05,pz,.1,.16,.12,0,[.3,.28,.3])}
 else if(MODELS){const n={pistol:'w_tuner',scatter:'w_scatter',rifle:'w_carrier',lance:'w_lance'}[wk],cg=S.chg||0,fl=(S.chgF||0)>0;wm(n,{e:wk==='lance'?.4+cg:.8+.3*Math.sin(t*5)+(S.flash>0?1:0)});
  if(wk==='scatter')wm(n,{p:'pump',dz:.11*Math.sin(Math.PI*Math.max(0,Math.min(1,S.cool*S.rateMul/WEAP.scatter.rate*1.5-.1)))});
  if(wk==='lance')for(let i=0;i<4;i++){const f=Math.max(0,Math.min(1,cg*4-i));wm(n,{p:'coil'+(i+1),w:1,e:fl?[2,2,2]:scl(wc,cg>=1?1.8+.4*Math.sin(t*12):1.6*f*f)})}}
 else if(wk==='pistol'){box(bx,by,bz,.13,.15,.42,0,[.55,.52,.5]);box(bx,by-.13,bz+.13,.1,.2,.12,0,[.3,.28,.3]);box(bx+.04,by+.13,bz+.05,.02,.14,.02,0,Z3,scl(wc,.6))}
 else if(wk==='scatter'){box(bx,by,bz,.22,.16,.5,0,[.45,.38,.4]);box(bx,by+.02,bz-.3,.24,.1,.12,0,[.25,.2,.22],scl(wc,.3));box(bx,by-.14,bz+.12,.1,.2,.12,0,[.3,.28,.3])}
 else if(wk==='lance'){const cg=S.chg||0,fl=(S.chgF||0)>0;box(bx,by,bz-.1,.14,.15,.85,0,[.32,.3,.38]);for(let i=0;i<4;i++){const f=Math.max(0,Math.min(1,cg*4-i)),em=fl?scl([1,1,1],.8+.2*Math.sin(t*40)):cg>=1?scl(wc,1.1+.3*Math.sin(t*12)):scl(wc,.1+.75*f*f);box(bx,by,bz-.15-i*.16,.2,.2,.05,t*(2+f*14),Z3,em);box(bx+.02,by+.115,bz-.12-i*.16,.07,.05,.09,0,f>0||fl?[.2,.2,.2]:[.08,.08,.1],em)}/* coils plus a row of top lights you can actually see from behind */box(bx,by-.14,bz+.15,.1,.2,.12,0,[.3,.28,.3])}
 else{box(bx,by,bz-.05,.12,.13,.7,0,[.4,.45,.48]);for(let i=0;i<3;i++)box(bx,by,bz-.1-i*.14,.15,.15,.04,0,Z3,scl(wc,.5+.4*Math.sin(t*10+i)));box(bx,by-.14,bz+.15,.1,.2,.12,0,[.3,.28,.3])}
 mflush();if(S.flash>0)box(bx,by+.04,bz-(MODELS?.52:.42),.16,.16,.05,t*20,Z3,wc);
}
