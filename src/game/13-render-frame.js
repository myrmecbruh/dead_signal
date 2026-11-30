function render(now){
 DC=0;gl.viewport(0,0,W,H);gl.clearColor(...FOG,1);gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 bindCube();const t=now/1000,sk=S.shake*(LOWSHK?.25:1),ovm=S.mode==='place',dm=S.mode==='demo';let eye;
 if(dm){const a=t*.07;eye=[Math.cos(a)*34,15+Math.sin(t*.13)*3,Math.sin(a)*34];gl.uniformMatrix4fv(U.VP,false,mul(proj,look(eye,[0,0,0],[0,1,0])));gl.uniform1f(U.fogD,.014)}else
 if(ovm){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const pts=[...S.tiles.keys()].map(k=>k.split(',').map(Number)).concat((S.cands||[]).map(c=>[c.x,c.z]));
  for(const[x,z]of pts){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  const cx=(x0+x1)/2*T,cz=(z0+z1)/2*T,k=Math.tan(.625),ex=((x1-x0)+1.6)*T/2,ez=((z1-z0)+1.6)*T/2,h=Math.max(24,ez/k,ex/(k*W/H));
  S.ov={cx,cz,h};eye=[cx,h,cz];gl.uniformMatrix4fv(U.VP,false,mul(proj,look(eye,[cx,0,cz],[0,0,-1])));gl.uniform1f(U.fogD,.004)}
 else{eye=add(eyePos(),[rnd(-sk,sk)*.4,rnd(-sk,sk)*.4,rnd(-sk,sk)*.4]);VPM=mul(proj,look(eye,add(eye,fwd()),[0,1,0]));gl.uniformMatrix4fv(U.VP,false,VPM);gl.uniform1f(U.fogD,.026)}
 gl.uniform3fv(U.eye,eye);gl.uniform3fv(U.fogC,FOG);gl.uniform1f(U.t,Math.floor(t*12));CULL=ovm||dm?0:95*95;CX=eye[0];CZ=eye[2];gl.uniform1f(U.amb,ovm?.45:dm?.2:.13);setLights(dm?[0,4,0]:eye,!ovm);
 for(let i=0;i<36;i++){const a=i*2.39996+t*.004,rr=78+(i*37%60),y=-26+(i*13%46)+Math.sin(t*.25+i)*2,x=Math.cos(a)*rr+S.pl.x*.3,z=Math.sin(a)*rr+S.pl.z*.3,ry=t*.05*(i%2?1:-1)+i,k=i%4;
  if(k===0){box(x,y,z,3,2.4,2.4,ry,[.2,.19,.18]);box(x+Math.sin(ry)*1.22,y+.1,z+Math.cos(ry)*1.22,2.3,1.7,.05,ry,Z3,scl([.35,.55,.6],.2+.3*Math.random()))}
  else if(k===1){box(x,y,z,1.6,4,1.8,ry,[.22,.24,.21]);for(let d=0;d<3;d++)box(x+Math.sin(ry)*.92,y+1.2-d*1.2,z+Math.cos(ry)*.92,1.2,.12,.05,ry,[.4,.4,.36])}
  else if(k===2){box(x,y,z,5,.5,5,ry,[.2,.2,.19]);box(x,y+.3,z,4.6,.1,.3,ry,Z3,[.25,.22,.08])}
  else{box(x,y,z,.5,6,.5,ry,[.24,.24,.24]);box(x,y+3.2,z,1.4,.3,.6,ry,Z3,scl([.9,.7,.35],.5+.3*Math.sin(t*3+i)))}}
 {const stat=q=>BATCH&&S.time-q.born>1.3&&!q.cor,sig=[...S.tiles.values()].filter(stat).length+'|'+S.walls.length+'|'+S.segs.length+'|'+S.rails.length+'|'+S.cans.length;if(sig!==S.bsig){S.bsig=sig;buildBatch(t,stat)}if(S.bN)drawBatch();
  for(const[k,tl]of S.tiles){BM=stat(tl)?2:0;drawTile(k,tl,t)}for(const q of S.segs){BM=stat(q.tl)?2:0;drawSeg(q)}for(const w of S.walls){BM=w.tl.born!=null&&stat(w.tl)?2:0;drawWall(w)}for(const w of S.rails){BM=stat(w.tl)&&!(w.off>0)?2:0;drawRail(w)}BM=0}
 for(const fl of S.fields)for(let q=0;q<10;q++){const a=q/10*Math.PI*2+t;box(fl.x+Math.cos(a)*4.5,.15,fl.z+Math.sin(a)*4.5,.3,.1,.3,a,Z3,scl([.4,.8,1],Math.min(1,fl.t)*.6))}
 for(const c of S.cracks){const k=1-c.t/1.6;for(let q=0;q<5;q++){const a=q*1.257+c.x;box(c.x+Math.cos(a)*k*1.3,.02,c.z+Math.sin(a)*k*1.3,.12+k*.9,.03,.12,a,[.05,.04,.04],scl([.9,.35,.15],k*.5))}if(Math.random()<.3)S.fx.push({x:c.x+rnd(-1,1),y:.2,z:c.z+rnd(-1,1),vx:0,vy:rnd(1,2.5),vz:0,life:.6,c:[.4,.35,.3],s:.15,g:2})}
 for(const b of S.breaches){const s=b.s,k=.5+.5*Math.sin(t*14);box(s.x-s.nx*.5,.9,s.z-s.nz*.5,s.nx?1:CS,.15+.3*k,s.nx?CS:1,0,Z3,scl(THR(),.4+.6*k))}
 for(const c of S.cans){box(c.x,.6,c.z,.9,1.2,.9,.4,[.55,.22,.12],c.fuse!=null?[1,.8,.3]:Z3);box(c.x,.75,c.z,.95,.15,.95,.4,Z3,scl([1,.45,.1],.4+.3*Math.sin(t*4+c.x)))}
 for(const e of S.en)if(e.climb===true&&e.y>-9){const r=EN[e.k].r;box(e.x+e.nx*(r+.1),.86,e.z+e.nz*(r+.1),1.8,.12,1.8,Math.atan2(e.nx,e.nz),Z3,scl(THR(),.5+.5*Math.sin(t*10)))}
 if(ovm){const p=S.pl;box(p.x,1,p.z,.9,2,.9,0,Z3,[.36,.88,.9]);box(p.x-Math.sin(S.yaw)*.9,1.8,p.z-Math.cos(S.yaw)*.9,.4,.4,.4,0,Z3,[.36,.88,.9])}
 const BARS=[[.9,.9,.9],[.9,.9,.2],[.2,.9,.9],[.2,.9,.2],[.9,.2,.9],[.9,.2,.2],[.2,.2,.9]];
 for(const o of S.orbs)box(o.x,o.y+Math.sin(t*4+o.x)*.1,o.z,o.c?.18:.22,o.c?.28:.22,o.c?.06:.22,t*3+o.z,Z3,o.c?[1,.82,.25]:[.3,.9,.95]);
 for(const e of S.en){const d=EN[e.k],r=d.r,ry=Math.atan2(S.pl.x-e.x,S.pl.z-e.z),fl=.55+Math.random()*.5,c=scl(d.col,fl),em=e.hit>0?[1,1,1]:Z3;const fx0=Math.sin(ry),fz0=Math.cos(ry),wk0=e.atk>0?1-e.atk/e.wind:0,off=e.atk>0?-wk0*.4:(e.lunge||0)>0?.7*e.lunge/.18:0,_x=e.x,_y=e.y,_z=e.z;e.x+=fx0*off;e.z+=fz0*off;e.y+=wk0*.3;
  if(e.k==='boss'){const s=r*1.6,px=Math.cos(ry),pz=-Math.sin(ry),fx=Math.sin(ry),fz=Math.cos(ry);box(e.x,e.y,e.z,s,s,s*.5,ry,scl([.22,.2,.28],fl),e.hit>0?[.5,.5,.5]:Z3);
   BARS.forEach((bc,i)=>{const o=(i-3)*s/7;box(e.x+px*o+fx*s*.26,e.y+(Math.random()<.1?rnd(-.3,.3):0),e.z+pz*o+fz*s*.26,s/7*.92,s*.82,.08,ry,Z3,scl(bc,.45+.5*fl))});
   for(let i=0;i<6;i++)box(e.x+rnd(-s,s),e.y+rnd(-s,s),e.z+rnd(-s,s),.5,.5,.5,rnd(0,6),c);
   for(let i=0;i<8;i++){const a=i/8*Math.PI*2+t*.6;box(e.x+Math.cos(a)*s*.95,e.y+s*.55+Math.sin(t*3+i)*.2,e.z+Math.sin(a)*s*.95,.18,1.6,.18,a,[.35,.33,.4],i%2?Z3:scl([1,.2,.3],.5+.5*Math.sin(t*5+i)))}
   box(e.x,e.y-s*.6,e.z,s*.6,s*.3,s*.6,t,[.25,.23,.3]);for(let q=1;q<=5;q++)box(e.x+Math.sin(t+q)*q*.2,e.y-s*.6-q*.6,e.z+Math.cos(t*1.3+q)*q*.2,.4-q*.05,.5,.4-q*.05,q,scl(c,.6));
   box(e.x+fx*s*.32,e.y-s*.32,e.z+fz*s*.32,s*.8,s*.12,.06,ry,Z3,scl([1,1,1],.2+.3*Math.random()));e.x=_x;e.y=_y;e.z=_z;continue}
  const fx=Math.sin(ry),fz=Math.cos(ry),rx=fz,rz=-fx,ec=e.k==='spit'?[1,.25,.35]:[1,.22,.3],wk=e.atk>0?1-e.atk/e.wind:0,
   P=(f,rr,y,sx,sy,sz,col,emi,ang)=>box(e.x+fx*f+rx*rr,e.y+y,e.z+fz*f+rz*rr,sx,sy,sz,ry+(ang||0),col,emi||em);
  if(e.climb===true){const an=Math.atan2(e.nx,e.nz),wx=-e.nx*r*.35,wz=-e.nz*r*.35,sc=e.k==='anchor'?1.3:1;
   for(let q=0;q<3;q++)box(e.x+wx,e.y+(q-1)*r*.7*sc,e.z+wz,r*1.1*sc,r*.65*sc,r*.55,an,scl(c,1-q*.1),em);
   for(let sd=-1;sd<=1;sd+=2)for(let j=0;j<3;j++){const sw=Math.sin(e.ph*16+j*2+sd)*.25*r;box(e.x+wx+Math.cos(an)*sd*r*.75*sc,e.y+(j-1)*r*.7*sc+sw,e.z+wz-Math.sin(an)*sd*r*.75*sc,r*.4,r*.14,r*.4,an,scl(c,.65),em)}
   box(e.x+wx*.2,e.y+r*1.05*sc,e.z+wz*.2,r*.4,r*.1,.06,an+Math.PI,Z3,ec)}
  else if(e.k==='anchor'){P(0,0,r*.1,r*1.6,r*.8,r*1.9,c);P(r*.9,0,r*.3,r*1.1,r*.6,r*.9,scl(c,.9));P(-r*.9,0,r*.2,r*1.2,r*.55,r*.8,scl(c,.8));
   for(let sd=-1;sd<=1;sd+=2)for(let j=0;j<4;j++){const sw=Math.sin(e.ph*5+j*1.4+sd)*.3*r,lf=(j-1.5)*r*.55+sw;P(lf,sd*r*.95,r*.1,r*.25,r*.25,r*.25,scl(c,.7));P(lf+sw*.4,sd*r*1.45,-r*.35,r*.2,r*.8,r*.2,scl(c,.6))}
   for(let sd=-1;sd<=1;sd+=2){P(r*1.5,sd*r*.6,r*.2+wk*.6,r*.9,r*.3,r*.3,scl(c,.75));P(r*1.95,sd*r*.45,r*.1+wk*.8,r*.25,r*.5,r*.2,[.6,.58,.55])}
   for(let q=0;q<3;q++)P(r*1.35,(q-1)*r*.3,r*.55,r*.22,r*.12,.05,Z3,ec)}
  else if(e.k==='warden'){P(0,0,0,r*1.3,r*.9,r*1.3,c);P(-r*.5,0,r*.2,r*.9,r*.6,r*.9,scl(c,.85));for(let sd=-1;sd<=1;sd+=2)for(let j=0;j<2;j++)P((j-.5)*r*.9,sd*r*.8,-r*.35,r*.2,r*.6,r*.2,scl(c,.6));
   if(e.sh==null||e.sh>0){const fa=e.fa||0;box(e.x+Math.sin(fa)*r*1.05,e.y+r*.25,e.z+Math.cos(fa)*r*1.05,r*1.8,r*1.5,.12,fa,[.2,.35,.42],scl([.4,.85,1],.35+.25*Math.sin(t*6)))}P(r*.66,0,r*.3,r*.4,r*.1,.05,Z3,ec)}
  else if(e.k==='mole'){P(0,0,0,r*1.2,r*.8,r*1.5,c);P(r*.9,0,r*.05,r*.55,r*.5,r*.6,scl(c,.8));for(let q=0;q<3;q++)P(r*(1.2+q*.18),0,r*.05,r*(.4-q*.1),r*(.4-q*.1),r*.15,[.55,.55,.58],Z3,t*12+q);
   for(const sd of[-1,1]){P(r*.3,sd*r*.7,-r*.3,r*.5,r*.25,r*.3,scl(c,.7));P(-r*.4,sd*r*.7,-r*.3,r*.4,r*.25,r*.3,scl(c,.7))}P(r*.7,0,r*.42,r*.5,r*.06,.05,Z3,ec)}
  else if(e.k==='mite'||e.k==='split'){P(r*.55,0,r*.05,r*.8,r*.6,r*.7,c);P(-r*.1,0,0,r*1.1,r*.75,r*.9,c);P(-r*.8,0,-.05*r,r*.8,r*.55,r*.7,scl(c,.85));
   for(let sd=-1;sd<=1;sd+=2)for(let j=0;j<3;j++){const sw=Math.sin(e.ph*14+j*2+sd)*.25*r,lf=(j-1)*r*.6+sw;P(lf,sd*r*.62,-r*.05,r*.18,r*.2,r*.18,scl(c,.7));P(lf+sw*.3,sd*r*.95,-r*.35,r*.14,r*.55,r*.14,scl(c,.6))}
   P(r*1.0,0,r*.12+wk*.2,r*.35,r*.08,.05,Z3,ec);
   if(e.k==='split')for(let j=0;j<3;j++)P(-r*(.2+j*.35),(j-1)*.25*r,r*.55,r*.38*(1+.12*Math.sin(t*6+j)),r*.38,r*.38,[.55,.9,.3],[.15,.3,.05])}
  else if(e.k==='husk'){const arm=wk*1.2;P(0,0,r*.1,r*1.3,r*1.5,r*1.0,c);P(r*.35,0,r*.95,r*.6,r*.5,r*.6,scl(c,.9));
   for(const sd of[-1,1]){P(r*.3,sd*r*.85,r*.3+arm*.6,r*.4,r*1.2,r*.4,scl(c,.8));P(r*.55+arm*.3,sd*r*.85,-r*.3+arm*1.1,r*.45,r*.4,r*.5,scl(c,.7))}
   for(const sd of[-1,1])P(-r*.2,sd*r*.4,-r*.75,r*.35,r*.6,r*.35,scl(c,.65));
   P(r*.66,r*.15,r*1.0,.16,.16,.05,Z3,ec);P(r*.66,-r*.15,r*1.0,.16,.16,.05,Z3,ec)}
  else{const sp=t*2+e.ph;box(e.x,e.y,e.z,r*1.1,r*1.1,r*1.1,sp,c,em);box(e.x,e.y,e.z,r*.95,r*1.3,r*.95,-sp*.7+.78,scl(c,.8),em);
   P(r*.55,0,0,r*.35,r*.35,r*.35,Z3,scl(ec,.6+.4*Math.sin(t*8)));
   for(let j=0;j<4;j++){const a=j*1.57+sp*.3;for(let q=1;q<=4;q++){const sw=Math.sin(t*3+j+q*.7)*.15*q;box(e.x+Math.cos(a)*r*.4+sw,e.y-r*.5-q*.32,e.z+Math.sin(a)*r*.4+sw*.5,.12,.22,.12,0,scl(c,.7-q*.1))}}}
  if(e.climb===2&&e.mt/e.md<.8)for(const sd of[-1,1]){const px=-e.nz*sd*r*.6,pz=e.nx*sd*r*.6,gx=e.bx+px+e.nx*.15,gz=e.bz+pz+e.nz*.15,bx0=e.x+px,bz0=e.z+pz;
   for(let i=1;i<=3;i++){const q=i/3;box(bx0+(gx-bx0)*q,e.y+(.85-e.y)*q,bz0+(gz-bz0)*q,r*.24,r*.24,r*.24,ry,scl(c,.75),em)}}
  for(let i=0;i<(e.k==='husk'?5:3);i++)box(e.x+rnd(-r,r)*1.3,e.y+rnd(-r,r)*1.3,e.z+rnd(-r,r)*1.3,r*.35,r*.35,r*.35,rnd(0,6),scl(c,.8),e.hit>0?[1,1,1]:Z3);
  e.x=_x;e.y=_y;e.z=_z}
 for(const s of S.shots)box(s.x,s.y,s.z,.35,.35,.35,t*8,Z3,[1,.3,.45]);
 for(const p of S.fx)box(p.x,p.y,p.z,p.s,p.s,p.s,p.life*9,Z3,scl(p.c,Math.min(1,p.life*2)));
 if(S.mode==='place'&&S.cands){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);const ac=TILES[S.placing].ac;
  for(const c of S.cands)if(c!==S.sel)box(c.x*T,-.4,c.z*T,T-.4,.3,T-.4,0,Z3,scl(ac,.1),.2);
  for(const sg of S.segs)if(sg.ch||sg.hot)box(sg.x-sg.nx*.4,.5,sg.z-sg.nz*.4,sg.nx?.5:CS,.3,sg.nx?CS:.5,0,Z3,sg.hot?[1,.4,.1]:THR(),.5);
  if(S.sel&&S.L){const ok=S.selOk,gc=ok?ac:[1,.15,.2],L=S.L;for(let i=0;i<9;i++){if(L.g[i])continue;const[wx,wz]=cellW(S.sel.x,S.sel.z,i);box(wx,-.4,wz,CS-.3,.9,CS-.3,0,Z3,scl(gc,.45+.2*Math.sin(t*8)),.6);if(i===L.pc&&!PADS.includes(S.placing))box(wx,1.2,wz,1.2,2.4,1.2,0,Z3,scl(gc,.6),.6)}
   for(const[a,b]of L.wl){const[ax,az]=cellW(S.sel.x,S.sel.z,ri(...a)),[bx,bz]=cellW(S.sel.x,S.sel.z,ri(...b)),hz=a[1]===b[1];box((ax+bx)/2,WH/2,(az+bz)/2,hz?CS:WT,WH,hz?WT:CS,0,Z3,scl(gc,.7),.6)}
   for(const i of L.cn){const[wx,wz]=cellW(S.sel.x,S.sel.z,i);box(wx,.6,wz,.9,1.2,.9,0,Z3,[1,.4,.1],.5)}
   for(let q=0;q<(S.rk||0);q++)box(S.sel.x*T-T/2+1.5+q*1.2,1.5,S.sel.z*T-T/2+1.5,.8,.8,.8,t,Z3,[1,.85,.3],.8);
   const nm=TILES[S.placing].name;$('hint').firstChild.textContent=(S.selOk?'':'BLOCKED · ')+nm.toUpperCase()+(RANKED.includes(S.placing)?' +'+(S.rk||0):'')+(TOUCH?' · TAP A SLOT, THEN PLACE':' · CLICK TO PLACE · R ROTATES · RED EDGES = CLIMBER RISK')}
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
 box(bx+.04,by-.16,bz+.42,.13,.13,.55,.12,[.27,.25,.24]);box(bx+.01,by-.13,bz+.17,.12,.14,.14,0,[.42,.34,.3]);
 if(wk==='blade'){const k=S.swing>0?1-S.swing/.25:0,a=S.swing>0?-1+2.1*k:-.3,px=bx-.02,py=by+.02,pz=bz+.3;
  box(px-Math.sin(a)*.45,py,pz-Math.cos(a)*.45,.07,.07,.95,a,[.5,.48,.46]);box(px-Math.sin(a)*.9,py,pz-Math.cos(a)*.9,.2,.2,.2,a,[.2,.3,.35],scl(wc,.5+.4*Math.sin(t*9)));box(px,py-.05,pz,.1,.16,.12,0,[.3,.28,.3])}
 else if(wk==='pistol'){box(bx,by,bz,.13,.15,.42,0,[.55,.52,.5]);box(bx,by-.13,bz+.13,.1,.2,.12,0,[.3,.28,.3]);box(bx+.04,by+.13,bz+.05,.02,.14,.02,0,Z3,scl(wc,.6))}
 else if(wk==='scatter'){box(bx,by,bz,.22,.16,.5,0,[.45,.38,.4]);box(bx,by+.02,bz-.3,.24,.1,.12,0,[.25,.2,.22],scl(wc,.3));box(bx,by-.14,bz+.12,.1,.2,.12,0,[.3,.28,.3])}
 else if(wk==='lance'){const cg=S.chg||0;box(bx,by,bz-.1,.14,.15,.85,0,[.32,.3,.38]);for(let i=0;i<4;i++)box(bx,by,bz-.15-i*.16,.2,.2,.05,t*(2+cg*20),Z3,scl(wc,.2+.8*cg));box(bx,by-.14,bz+.15,.1,.2,.12,0,[.3,.28,.3])}
 else{box(bx,by,bz-.05,.12,.13,.7,0,[.4,.45,.48]);for(let i=0;i<3;i++)box(bx,by,bz-.1-i*.14,.15,.15,.04,0,Z3,scl(wc,.5+.4*Math.sin(t*10+i)));box(bx,by-.14,bz+.15,.1,.2,.12,0,[.3,.28,.3])}
 if(S.flash>0)box(bx,by+.02,bz-.42,.16,.16,.05,t*20,Z3,wc);
}
