/* ---------- render ---------- */
let W=0,H=0,proj;
/* pixel size is measured against a 1080-row screen, so the same setting gives the same chunkiness on a phone and a PC (a phone renders above its CSS size) */
function resize(){const px=Math.min(4,PIX+Math.max(0,Q-3)),dpr=Math.min(3,(typeof devicePixelRatio==='number'&&devicePixelRatio)||1),ih=Math.max(1,innerHeight);H=cv.height=Math.max(90,Math.round(Math.min(1080/px,ih*dpr)));W=cv.width=Math.max(160,Math.round(H*innerWidth/ih));proj=persp(1.25,W/H,.05,220);const dc=$('dmgc');dc.width=W;dc.height=H}
addEventListener('resize',resize);
const LB=new Float32Array(600);
const PLC=Object.fromEntries(['van','organ','rack','pad','spike','sentry','beam','vend','tower','cache','pulse','mend','amp','snare','core'].map(k=>[k,scl(TILES[k].ac,k==='core'?.8:.9)]));// plate lights follow the plate's accent colour
function setLights(eye,on){if(!on){gl.uniform1f(U.NL,0);return}const p=S.pl,Ls=[],f=fwd();
 for(const l of S.lt)Ls.push([l.x,l.y,l.z,l.r,scl(l.c,Math.max(0,l.life/l.max))]);
 for(const tl of S.tiles.values()){const a=PLC[tl.t];if(a&&!tl.cor&&!(tl.t==='cache'&&tl.open))Ls.push([tl.px,2.2,tl.pz,tl.t==='tower'?24:PADS.includes(tl.t)?13:11,scl(a,.9)])}
 for(const b of S.breaches)Ls.push([b.s.x,1.2,b.s.z,11,THR()]);
 if(S.boss&&!S.boss.dead)Ls.push([S.boss.x,S.boss.y,S.boss.z,18,[.7,.7,.75]]);
 Ls.sort((a,b)=>Math.hypot(a[0]-p.x,a[2]-p.z)-Math.hypot(b[0]-p.x,b[2]-p.z));
 const L=[[eye[0],eye[1]+.4,eye[2],17,[.5,.44,.34]]];if(S.flash>0)L.push([eye[0]+f[0]*1.5,eye[1],eye[2]+f[2]*1.5,15,scl(WEAP[S.weapons[S.wi]].col,1.3)]);
 for(const l of Ls){if(L.length>=(Q>=3?4:8))break;L.push(l)}
 L.forEach((l,i)=>{LPB.set([l[0],l[1],l[2],l[3]],i*4);LCB.set(l[4],i*3)});gl.uniform4fv(U.PL,LPB);gl.uniform3fv(U.PC,LCB);gl.uniform1f(U.NL,L.length)}
const MPLATE={sentry:'p_mast',beam:'p_lamp',vend:'p_booth',cache:'p_crate',rack:'p_rack',organ:'p_organ',tower:'p_spire',van:'p_van'};
function drawTile(k,tl,t){const[x,z]=k.split(',').map(Number),cx=tl.px,cz=tl.pz,d=TILES[tl.t],age=Math.min(1,(S.time-tl.born)/.6),dy=-7*(1-age)*(1-age),L=tl.L,pad=PADS.includes(tl.t),pk=(S.time-(tl.fire||-9))/.4;
  const pu=.6+.4*Math.sin(t*3+x+z),ac=scl(tl.cor?[.7,.08,.18]:d.ac,pu);
  for(let i=0;i<9;i++){if(L.g[i])continue;const[wx,wz]=cellW(x,z,i);const ca=Math.min(1,Math.max(0,(S.time-tl.born-i*.07)/.45)),dy=-9*(1-ca)*(1-ca);const[cr,cc]=rc(i),X=3*x+cc-1,Z=3*z+cr-1,hh=((X*73856093)^(Z*19349663))>>>0,base=[.42+.02*(hh%3),.42+.02*(hh%3),.4],mc=tl.t==='core'||tl.t==='plain'?base:[base[0]*.5+d.col[0]*.5,base[1]*.5+d.col[1]*.5,base[2]*.5+d.col[2]*.5];
   const gf=tl.t==='sentry'||tl.t==='beam',cf=tl.t==='vend'||tl.t==='cache';MAT=TEXOK&&gf?2:TEXOK&&cf?3:tl.t==='van'?5:1;sb(wx,-.4+dy,wz,CS-.12,.8,CS-.12,0,tl.cor?scl(mc,.4):TEXOK&&gf?scl(mc,.8):mc);MAT=5;sb(wx,-.46+dy,wz,CS+.02,.8,CS+.02,0,scl(tl.cor?scl(mc,.4):mc,.78));sb(wx,-6.8+dy,wz,CS-.12,12,CS-.12,0,[.17,.17,.18]);MAT=0;
   if(TEXOK&&(gf||cf||tl.t==='van')){}else if(tl.t==='sentry'||tl.t==='beam'){sb(wx,.012+dy,wz,CS-.5,.02,CS-.5,0,[.16,.17,.18]);for(let q=-3;q<=3;q++)sb(wx+q*.62,.03+dy,wz,.12,.03,CS-.6,0,[.36,.38,.4])}
   else if(tl.t==='vend'||tl.t==='cache'){for(let q=0;q<16;q++)if((q+(q>>2))%2)sb(wx+((q&3)-1.5)*1.25,.012+dy,wz+((q>>2)-1.5)*1.25,1.25,.02,1.25,0,[.3,.3,.28])}
   else if(tl.t==='pad'||tl.t==='rack'){MAT=1;sb(wx,.012+dy,wz,CS-.4,.02,CS-.4,0,[.13,.13,.14]);for(let q=-3;q<=3;q++)sb(wx,.03+dy,wz+q*.62,CS-.6,.03,.1,0,[.2,.2,.21]);MAT=0}
   else if(tl.t==='van'||tl.t==='organ'||tl.t==='tower'){MAT=1;sb(wx,.012+dy,wz,CS-.4,.02,CS-.4,0,[.34,.31,.27]);MAT=0}
   const dk=hh%9;if(dk===0){sb(wx,.01+dy,wz,2.2,.03,2.2,0,[.1,.1,.1]);for(let q=-2;q<=2;q++)sb(wx+q*.42,.03+dy,wz,.1,.03,2.1,0,[.3,.3,.29])}
   else if(dk===1){sb(wx+(hh%2?1:-1)*1.4,.01+dy,wz,.35,.03,CS-.6,0,[.55,.45,.12])}else if(dk===2){sb(wx+((hh>>3)%3-1),.005+dy,wz+((hh>>5)%3-1),1.6,.02,1.1,(hh%7)*.4,[.25,.24,.22])}
   else if(dk===3){sb(wx,.01+dy,wz,.7,.04,.7,0,[.16,.16,.16]);sb(wx,.02+dy,wz,.5,.04,.5,0,[.08,.08,.08])}
   else if(dk>=4&&dk<=6){const pp=propAt(X,Z);if(pp){const{ox,oz,sx,sz,fy,kind}=pp;if(MODELS)mdl(['prop_monitor','prop_cabinet','prop_rubble','prop_lamp'][kind],ox,dy,oz,fy,{e:kind===0?.25+.6*Math.random():kind===1?.5+.5*Math.sin(t*2+hh):1.1+.25*Math.sin(t*2+hh)});else 
    {if(kind===0){sb(ox,.45+dy,oz,.9,.9,.6,fy,[.3,.3,.27]);sb(ox,1.25+dy,oz,.8,.7,.7,fy,[.24,.23,.22]);db(ox-sx*.31,1.27+dy,oz-sz*.31,.6,.5,.05,fy,Z3,scl([.3,.6,.65],.25+.25*Math.random()))}
    else if(kind===1){sb(ox,.8+dy,oz,.8,1.6,.6,fy,[.3,.33,.29]);sb(ox-sx*.31,1.2+dy,oz-sz*.31,.5,.06,.05,fy,[.55,.55,.5]);sb(ox-sx*.31,.6+dy,oz-sz*.31,.5,.06,.05,fy,[.55,.55,.5])}
    else if(kind===2){sb(ox,.25+dy,oz,1.3,.5,.5,fy,[.28,.26,.24]);sb(ox,.6+dy,oz,1.1,.25,.4,fy+.08,[.33,.3,.26])}
    else{sb(ox,.7+dy,oz,.12,1.4,.12,0,[.3,.3,.3]);db(ox,1.45+dy,oz,.45,.18,.45,0,Z3,scl([1,.72,.35],.6+.15*Math.sin(t*2+hh)))}}}}
   if(tl.cor){db(wx,.04+dy,wz,CS-.4,.04,CS-.4,0,Z3,scl([.6,.04,.14],.35+.25*Math.sin(t*5+i)));{const vk=Math.min(1,(S.time-(tl.cort||0))/3);for(let q=0;q<5;q++){const a=q*1.2566+i+hh%5,ln=vk*CS*.55*(.6+.4*((hh>>q)&1));db(wx+Math.cos(a)*ln/2,.07+dy,wz+Math.sin(a)*ln/2,ln,.03,.09,-a,[.05,.0,.02],scl([.9,.1,.25],.4+.4*Math.sin(t*7+q+i)))}}db(wx+rnd(-2,2),rnd(.1,1.2),wz+rnd(-2,2),.3,.3,.3,rnd(0,6),[.15,.05,.08],[.5,.05,.12])}
   else if(pad){MAT=1;db(wx,.03+dy,wz,CS-.5,.04,CS-.5,0,TEXOK?scl(d.col,.55):Z3,scl(d.ac,(TEXOK?.1:.16)+.08*Math.sin(t*3+i)));MAT=0;if(tl.t==='pulse'&&pk<1)db(wx,.25,wz,CS-.4,.4*(1-pk)+.05,CS-.4,0,Z3,scl(d.ac,1-pk));
    if(tl.t==='snare')db(wx+Math.sin(t*2+i)*1.5,.08+dy,wz+Math.cos(t*2+i)*1.5,.4,.08,.4,t,Z3,ac)}}
  for(let i=0;i<(tl.rk||0);i++)sb(cx-CS/2+1+i*.8,.08+dy,cz-CS/2+1,.45,.1,.45,0,Z3,[1,.85,.3]);
  if(tl.cor){const n=Math.floor((tl.cl||0)/3*24);for(let i=0;i<n;i++){const a=i/24*Math.PI*2;db(S.pl.x+Math.cos(a)*1.6,.15,S.pl.z+Math.sin(a)*1.6,.25,.1,.25,a,Z3,[.4,.95,1])}}
  else if(MODELS&&MPLATE[tl.t]){const n=MPLATE[tl.t],g=tl.t==='rack'&&tl.open?0:tl.t==='van'?.5+.5*Math.random():tl.t==='organ'?.35+1.3*Math.max(0,1-pk/2):.8+.35*Math.sin(t*(tl.t==='beam'&&tl.tg?14:3)),ry=tl.t==='van'?.15:0;mdl(n,cx,dy,cz,ry,{e:g});
   if(tl.t==='beam'){if(tl.tg&&!tl.tg.dead)tl.aim=Math.atan2(tl.tg.x-cx,tl.tg.z-cz);mdl(n,cx,dy,cz,0,{p:'head',yr:(tl.aim||0)+(tl.tg?0:Math.sin(t*.5)*.8),e:tl.tg?1.6:g})}
   else if(tl.t==='sentry')mdl(n,cx,dy,cz,0,{p:'head',yr:tl.aim,e:g});
   else if(tl.t==='cache'){if(tl.open&&tl.ot==null)tl.ot=S.time;const k=tl.open?Math.min(1,(S.time-tl.ot)/.45):0;mdl(n,cx,dy,cz,0,{p:'lid',xr:-1.9*k*(2-k),e:g})}
   else if(tl.t==='tower')mdl(n,cx,dy,cz,0,{p:'beacon',yr:t*2,e:1+.6*Math.sin(t*6)});
   else if(tl.t==='van')mdl(n,cx,dy,cz,ry,{p:'dish',yr:Math.sin(t*.3)*.4})}
  else if(tl.t==='beam'){db(cx,.8+dy,cz,.6,1.6,.6,0,[.35,.3,.34]);db(cx,1.7+dy,cz,.8,.4,.8,t,Z3,scl(d.ac,.6+.3*Math.sin(t*12)))}
  else if(tl.t==='vend'){db(cx,1+dy,cz,1.4,2,.7,0,[.35,.36,.32]);db(cx,1.3+dy,cz+.36,1,.7,.04,0,Z3,scl(d.ac,.7+.2*Math.sin(t*4)));db(cx,2.15+dy,cz,1.5,.15,.8,0,Z3,scl(d.ac,.5))}
  else if(tl.t==='cache'){if(!tl.open){db(cx,.6+dy,cz,1.6,1.2,1.6,0,[.45,.36,.26]);db(cx,.6+dy,cz,1.66,.2,1.66,0,Z3,scl(d.ac,.6+.3*Math.sin(t*3)))}else db(cx,.15+dy,cz,1.6,.3,1.6,0,[.25,.2,.16])}
  else if(tl.t==='tower'){for(let i=0;i<5;i++)db(cx,i*1.8+.9+dy,cz,3-i*.45,1.8,3-i*.45,i*.35,[.55,.53,.6],i===4?[.2,.2,.25]:Z3);db(cx,9.4+dy,cz,1,1,1,t,Z3,scl([1,1,1],.6+.4*Math.sin(t*6)))}
  else if(tl.t==='sentry'){db(cx,1.1+dy,cz,.35,2.2,.35,0,[.3,.32,.38]);db(cx,2.3+dy,cz,.8,.45,1.1,tl.aim,[.35,.5,.6],scl(d.ac,.25));db(cx+Math.sin(tl.aim)*.6,2.3+dy,cz+Math.cos(tl.aim)*.6,.15,.15,.3,tl.aim,Z3,d.ac)}
  else if(tl.t==='stair')drawStair(tl,t);
  else if(tl.t==='core'){db(cx,.05,cz,.8,.05,.8,t,Z3,ac)}
  else if(tl.t==='van'){db(cx,1.1+dy,cz,4.2,2.2,2.2,.15,[.55,.56,.52]);db(cx,2.3+dy,cz,1.2,.25,1.2,.15,[.3,.3,.3]);db(cx,2.7+dy,cz,1.8,.08,1.8,t*.2,[.5,.5,.5]);db(cx+Math.sin(.15)*1.12,1.3+dy,cz+Math.cos(.15)*1.12,2.4,.5,.04,.15,Z3,scl([.4,.6,.65],.2+.2*Math.random()));for(const q of[-1.4,1.4])db(cx+q,.3+dy,cz-1.15,.6,.6,.25,.15,[.12,.12,.12])}
  else if(tl.t==='organ'){const k3=(S.time-(tl.fire||-9));for(let q=0;q<7;q++){const h=1.5+((q*37)%5)*.6+(k3<.6?Math.sin(k3*20+q)*.15:0);db(cx-1.05+q*.35,h/2+dy,cz,.28,h,.28,0,[.55,.48,.4],k3<.8?scl(d.ac,.6*(1-k3/.8)):Z3)}db(cx,.4+dy,cz+.7,2.4,.8,.6,0,[.35,.28,.24])}
  else if(tl.t==='rack'){db(cx,1+dy,cz,2,2,.3,0,[.3,.28,.26]);if(!tl.open)for(let q=-1;q<=1;q++)db(cx+q*.6,1.1+dy,cz+.2,.15,1.2,.15,0,[.5,.5,.5],scl(d.ac,.4+.3*Math.sin(t*4+q)))}
  else if(tl.t==='pad'){db(cx,.06+dy,cz,2.4,.1,2.4,t*.5,[.25,.3,.33],scl(d.ac,.35+.25*Math.sin(t*5)));db(cx,.12+dy,cz,1.2,.06,1.2,-t,Z3,d.ac)}
  if(tl.t==='spike'&&!tl.cor){// strike for 0.8 s every 2.4 s; the last 0.8 s before a strike is the warning (red pulse, trembling tips)
   const ph=S.time%2.4,strike=ph<.8,warn=ph>1.6?(ph-1.6)/.8:0,snap=strike?Math.min(1,ph/.05):0,h=strike?1.05*snap+.05:.06+.16*warn*(.75+.25*Math.sin(t*70)),glow=strike?Math.max(0,1-ph/.25):warn*(.45+.35*Math.sin(t*(10+30*warn))),tc=THR(),tip=strike||warn>0?scl(tc,.4+.6*(strike?1:warn)):Z3;
   for(let i=0;i<9;i++){if(L.g[i])continue;const[wx,wz]=cellW(x,z,i);if(glow>.02)db(wx,.025+dy,wz,CS-.5,.03,CS-.5,0,Z3,scl(tc,.75*glow));
    for(let q=0;q<4;q++){const ox=(q%2-.5)*2.4,oz=((q>>1)-.5)*2.4,X=wx+ox,Z=wz+oz;db(X,.02+dy,Z,.42,.04,.42,.785,[.08,.07,.07]);
     db(X,.02+h*.18+dy,Z,.32,h*.36,.32,.785,[.58,.56,.55]);db(X,.02+h*.5+dy,Z,.19,h*.3,.19,.785,[.66,.64,.62]);db(X,.02+h*.78+dy,Z,.08,h*.28,.08,.785,[.75,.73,.7],tip)}}}}
function drawSeg(sg){const age=Math.min(1,(S.time-sg.tl.born)/.6),dy=-7*(1-age)*(1-age);
  {const hh=((Math.round(sg.x*7)*73856093)^(Math.round(sg.z*7)*19349663))>>>0,o=((hh%7)/7-.5)*(CS-1),ex=sg.x+(sg.nx?0:o)-sg.nx*.05,ez=sg.z+(sg.nx?o:0)-sg.nz*.05;
   if(hh%4===0){const ln=1.5+(hh>>4)%4;sb(ex,-.8-ln/2+dy,ez,.07,ln,.07,0,[.12,.12,.12]);sb(ex,-.8-ln+dy,ez,.22,.22,.22,.6,[.25,.24,.22])}
   else if(hh%4===1&&sg.ch){sb(ex+sg.nx*.2,.25+dy,ez+sg.nz*.2,.14,.5,.14,.3,[.4,.38,.42]);sb(ex+sg.nx*.2,.55+dy,ez+sg.nz*.2,.5,.08,.1,(hh%3)*.6,[.45,.43,.47])}
   else if(hh%4===2){sb(ex-sg.nx*.15,-.55+dy,ez-sg.nz*.15,sg.nx?.25:1.2,.3,sg.nx?1.2:.25,0,[.22,.21,.2])}}
  if(sg.ch)for(let q=0;q<6;q++){const o=(q-2.5)*(CS/6);sb(sg.x+sg.nx*.55+(sg.nx?0:o),.015+dy,sg.z+sg.nz*.55+(sg.nx?o:0),sg.nx?.5:CS/12,.03,sg.nx?CS/12:.5,sg.nx?0:0,q%2?[.08,.08,.08]:[.75,.6,.12])}sb(sg.x+sg.nx*.2,.02+dy,sg.z+sg.nz*.2,sg.nx?.12:CS-.2,.06,sg.nx?CS-.2:.12,0,Z3,scl(sg.tl.cor?[.7,.08,.18]:sg.ent?THR():TILES[sg.tl.t].ac,.5));
  if(sg.ent)for(let r=0;r<7;r++){const w=3.6*(1-r/7),d=.25+r*.28;sb(sg.x+sg.nx*d,.03+dy,sg.z+sg.nz*d,sg.nx?.26:w,.03,sg.nx?w:.26,0,Z3,scl(THR(),.5))}}// one big stepped triangle pointing inward
function drawWall(w){if(w.prop||w.spire||w.stairSide||w.stairEnd)return;const age=Math.min(1,(S.time-w.tl.born)/.6),dy=-7*(1-age)*(1-age),hh=w.h||WH;if(MODELS&&w.tl.t==='cover'){const L=Math.max(w.sx,w.sz),n=Math.max(1,Math.round(L/2.67)),s=L/n/2.5;for(let q=0;q<n;q++){const o=((q+.5)/n-.5)*L,al=w.sx>w.sz;mdl('p_barricade',w.cx+(al?o:0),dy,w.cz+(al?0:o),(al?0:Math.PI/2)+(q%2)*Math.PI,{s})}return}MAT=4;sb(w.cx,hh/2+dy,w.cz,w.sx,hh,w.sz,0,TEXOK?[.52,.49,.56]:[.44,.41,.48]);MAT=0;if(!TEXOK){const L2=Math.max(w.sx,w.sz),n=Math.round(L2/1.3);for(let q=0;q<=n;q++){const o=(q/n-.5)*(L2-.2);sb(w.cx+(w.sx>w.sz?o:0),hh/2+dy,w.cz+(w.sx>w.sz?0:o),w.sx>w.sz?.12:w.sx+.08,hh+.02,w.sx>w.sz?w.sz+.08:.12,0,[.34,.32,.36])}sb(w.cx,.06+dy,w.cz,w.sx+.15,.12,w.sz+.15,0,[.28,.27,.3])}sb(w.cx,hh+.05+dy,w.cz,w.sx,.1,w.sz,0,Z3,scl(TILES[w.tl.t].ac,.8))}
function drawRail(w){if(w.off>0){if(BM!==1)for(let q=0;q<3;q++)box(w.cx+rnd(-1,1)*(w.sx/2),.1,w.cz+rnd(-1,1)*(w.sz/2),.15,.1,.15,rnd(0,6),[.3,.2,.15],[.9,.4,.1]);return}const age=Math.min(1,(S.time-w.tl.born)/.6),dy=-7*(1-age)*(1-age),ac=w.ent?scl(THR(),.7):scl(TILES[w.tl.t].ac,.55);MAT=6;sb(w.cx,.8+dy,w.cz,w.sx,.09,w.sz,0,[.5,.48,.52],ac);
  const L=Math.max(w.sx,w.sz),n=Math.max(1,Math.round(L/2));for(let i=0;i<=n;i++){const o=(i/n-.5)*(L-.2);sb(w.cx+(w.sx>w.sz?o:0),.4+dy,w.cz+(w.sx>w.sz?0:o),.12,.8,.12,0,[.4,.38,.44])}MAT=0}
function buildBatch(t,stat){REC={p:[],n:[],c:[],e:[],m:[]};BM=1;const oc=CULL;CULL=0;
 for(const[k,tl]of S.tiles)if(stat(tl)){YOFF=(tl.lv||0)*LH;drawTile(k,tl,t)}for(const q of S.segs)if(stat(q.tl)){YOFF=(q.lv||0)*LH;drawSeg(q)}for(const w of S.walls)if(w.tl.born!=null&&stat(w.tl)){YOFF=w.y0||0;drawWall(w)}for(const w of S.rails)if(stat(w.tl)&&!(w.off>0)){YOFF=w.y0||0;drawRail(w)}YOFF=0;
 BM=0;CULL=oc;S.bN=REC.p.length/3;if(gl&&bb){for(const k of['p','n','c','e','m']){gl.bindBuffer(gl.ARRAY_BUFFER,bb[k]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(REC[k]),gl.STATIC_DRAW)}}REC=null}
function drawBatch(){const L=[[aP,'p'],[aN,'n'],[aC,'c'],[aE,'e'],[aM,'m']];for(const[loc,k]of L){gl.bindBuffer(gl.ARRAY_BUFFER,bb[k]);gl.vertexAttribPointer(loc,k==='m'?1:3,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(loc)}
 MM.fill(0);MM[0]=MM[5]=MM[10]=MM[15]=1;gl.uniformMatrix4fv(U.M,false,MM);gl.uniform1f(U.uA,1);gl.uniform1f(U.A,1);gl.drawArrays(gl.TRIANGLES,0,S.bN);DC++;
 gl.uniform1f(U.uA,0);gl.disableVertexAttribArray(aC);gl.disableVertexAttribArray(aE);gl.disableVertexAttribArray(aM);gl.vertexAttrib3f(aC,0,0,0);gl.vertexAttrib3f(aE,0,0,0);gl.vertexAttrib1f(aM,0);bindCube()}
