const WH=1,WT=.5,DIRS=[[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]];
function wb(cx,cz,sx,sz,tl){return{cx,cz,sx,sz,x0:cx-sx/2,x1:cx+sx/2,z0:cz-sz/2,z1:cz+sz/2,tl}}
const CS=T/3;
/* Wyatt fork: decks. Keys carry a deck index L when L>0 ("X,Z,L"), so deck 0 keys are unchanged. Decks are LH units apart. */
const LH=9;
const rc=i=>[i/3|0,i%3],ri=(r,c)=>r*3+c,rot1=([r,c])=>[c,2-r],gk=(X,Z,L)=>L?X+','+Z+','+L:X+','+Z;
const ge=(a,b,c,d,L)=>((a<c||(a===c&&b<d))?a+','+b+'|'+c+','+d:c+','+d+'|'+a+','+b)+(L?'|'+L:'');
const ek=(a,b)=>{const s=ri(a[0],a[1]),t=ri(b[0],b[1]);return Math.min(s,t)+'-'+Math.max(s,t)};
const TPLS=[[["...","...","..."],[]],[["...",".X.","..."],[]],[["X..","...","..X"],[]],[["..X","...","..."],[["h",0,0],["v",1,1]]],
 [["XXX","...","XXX"],[]],[["X.X","...","X.X"],[]],[["...","...","XXX"],[["h",0,1]]],[["...","...","..."],[["v",0,0],["v",1,0],["v",1,1],["v",2,1]]],
 [["...","...","..."],[["h",0,1],["v",1,0],["v",1,1]]],[["XX.","X..","..."],[["v",2,0]]],[["..X","...","X.."],[["h",0,0],["h",1,2]]],[["X.X","X.X","..."],[]]];
const TPL=TPLS.map(([g,w])=>({g:g.join('').split('').map(ch=>ch==='X'?1:0),wl:w.map(([t,r,c])=>t==='h'?[[r,c],[r+1,c]]:[[r,c],[r,c+1]])}));
function lconn(g,wl){const fl=[];for(let i=0;i<9;i++)if(!g[i])fl.push(i);if(!fl.length)return false;const W=new Set(wl.map(([a,b])=>ek(a,b))),seen=new Set([fl[0]]),q=[fl[0]];
 while(q.length){const i=q.pop(),[r,c]=rc(i);for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){const r2=r+dr,c2=c+dc;if(r2<0||r2>2||c2<0||c2>2)continue;const j=ri(r2,c2);if(g[j]||seen.has(j)||W.has(ek([r,c],[r2,c2])))continue;seen.add(j);q.push(j)}}return seen.size===fl.length}
function rotL(L){const g=Array(9);for(let i=0;i<9;i++)g[ri(...rot1(rc(i)))]=L.g[i];return{g,wl:L.wl.map(([a,b])=>[rot1(a),rot1(b)]),pc:ri(...rot1(rc(L.pc))),cn:L.cn.map(i=>ri(...rot1(rc(i)))),en:(L.en||[]).map(([i,dx,dz])=>[ri(...rot1(rc(i))),-dz,dx]),rd:L.rd?[-L.rd[1],L.rd[0]]:undefined}}
const PADS=['mend','amp','pulse','snare','spike'];
const COMBOS=[['sentry','sentry','Crossfire: masts fire 30% faster'],['beam','amp','Overdrive: Arc Lamp +60% damage, but it burns you up close'],['mend','mend','Resonance: healing ×1.5'],
 ['snare','pulse','Feedback: Shock Plate +50% damage'],['spike','snare','Meat grinder: spikes +50% damage'],['pulse','cache','Short fuse: shockwaves set off nearby canisters'],['rack','rack','Arsenal: racks draw double breaches'],['pad','spike','Drop zone: landing from a jump pad slams static around you'],['organ','mend','Hymn: the organ heals 3× more'],['tower','tower','Relay chain: spires fire twice as fast'],['tower','amp','Boosted relay: spire beam +60% damage']];
const adjHas=(tl,ty)=>tl.adj&&tl.adj.has(ty);
function genLayout(type){if(type==='stair'){/* full floor; rd = direction the stairs climb (from the centre cell toward an edge) */const d=[[1,0],[-1,0],[0,1],[0,-1]][Math.random()*4|0];return{g:Array(9).fill(0),wl:[],pc:4,cn:[],en:[[1,0,-1],[5,1,0],[7,0,1],[3,-1,0]].filter(([,dx,dz])=>!(dx===d[0]&&dz===d[1])&&!(dx===-d[0]&&dz===-d[1])).slice(0,1),rd:d}}
 for(let n=0;n<60;n++){let g,wl;
  if(Math.random()<.45){const t=TPL[Math.random()*TPL.length|0];g=t.g.slice();wl=t.wl.map(w=>w.map(a=>a.slice()))}
  else{g=Array(9).fill(0);const k=[0,1,1,2,2,3][Math.random()*6|0];for(let i=0;i<k;i++)g[Math.random()*9|0]=1;wl=[];
   const nw=type==='cover'?3+(Math.random()*2|0):[0,0,1,1,2][Math.random()*5|0];for(let i=0;i<nw;i++){const r=Math.random()*3|0,c=Math.random()*3|0,b=Math.random()<.5?[r+1,c]:[r,c+1];if(b[0]<3&&b[1]<3&&!wl.some(w=>ek(w[0],w[1])===ek([r,c],b)))wl.push([[r,c],b])}}
  wl=wl.filter(([a,b])=>!g[ri(...a)]&&!g[ri(...b)]);
  if(type==='cover'&&wl.length<2)continue;if(['tower','van','organ','stair'].includes(type)&&g[4])continue;if(PADS.includes(type)&&g.filter(v=>v).length>2)continue;
  if(g.filter(v=>!v).length<5||!lconn(g,wl))continue;
  const fl=[...Array(9).keys()].filter(i=>!g[i]),pc=!g[4]?4:fl[Math.random()*fl.length|0],cn=[];
  if(!['tower','stair',...PADS].includes(type)&&Math.random()<.45){const o=fl.filter(i=>i!==pc),m=Math.random()<.4?2:1;for(let i=0;i<m&&o.length;i++)cn.push(o.splice(Math.random()*o.length|0,1)[0])}
  // entry points: 1-3 outer cell edges (on different sides where possible) where static can climb up; none on the van
  const per=[];for(const i of fl){const[r,c]=rc(i);if(r===0)per.push([i,0,-1]);if(r===2)per.push([i,0,1]);if(c===0)per.push([i,-1,0]);if(c===2)per.push([i,1,0])}
  const ne=type==='van'?0:Math.random()<.25?1:Math.random()<.85?2:3,en=[];per.sort(()=>Math.random()-.5);
  for(const q of per){if(en.length>=ne)break;if(en.some(o=>o[1]===q[1]&&o[2]===q[2])&&per.some(o=>!en.some(e=>e[1]===o[1]&&e[2]===o[2])))continue;en.push(q)}
  let L={g,wl,pc,cn,en};for(let i=Math.random()*4|0;i>0;i--)L=rotL(L);return L}
 return{g:Array(9).fill(0),wl:[],pc:4,cn:[]}}
const cellW=(x,z,i)=>{const[r,c]=rc(i);return[x*T+(c-1)*CS,z*T+(r-1)*CS]};
/* floorH(x,z,y): the highest walkable surface at (x,z) that is no more than a step (1.2) above y, over every deck: {h,t,lv,c} or null.
   Stair cells also offer their slope (see rampH). With y omitted it looks from far above (any surface). */
function rampH(c,x,z){const r=c.ramp;const s=Math.max(0,Math.min(1,((x-r.x0)*r.dx+(z-r.z0)*r.dz)/r.len));return c.lv*LH+s*LH}
function floorH(x,z,y){if(!S.cells)return null;const X=Math.round(x/CS),Z=Math.round(z/CS),yy=y==null?1e9:y+1.2;let best=null;
 for(let L=0;L<=S.maxDeck;L++){const c=S.cells.get(gk(X,Z,L));if(!c)continue;let h=L*LH;if(h<=yy&&(!best||h>best.h))best={h,t:c.t,lv:L,c};if(c.ramp){const rh=rampH(c,x,z);if(rh<=yy&&(!best||rh>best.h))best={h:rh,t:c.t,lv:L,c,ramp:1}}}return best}
function floorAt(x,z,y){const f=floorH(x,z,y);return f?f.t:null}
const deckOf=y=>Math.max(0,Math.min(S.maxDeck||0,Math.round(y/LH)));
function rseg(out,hz,fc,c0,c1,tl){if(c1-c0<.1)return;const m=(c0+c1)/2,L=c1-c0;out.push(hz?wb(m,fc,L,.14,tl):wb(fc,m,.14,L,tl))}
function buildWalls(){S.walls=[];S.rails=[];S.cells=new Map();S.wset=new Set();S.segs=[];S.fk=null;S.pcell=new Set();S.lk=new Map();S.open=new Set();S.stairTop=null;
 S.maxDeck=0;for(const tl of S.tiles.values())S.maxDeck=Math.max(S.maxDeck,tl.lv||0);
 for(const[k,tl]of S.tiles){const[x,z]=k.split(',').map(Number),L=tl.L,lv=tl.lv||0,y0=lv*LH;
  for(let i=0;i<9;i++)if(!L.g[i]){const[r,c]=rc(i);S.cells.set(gk(3*x+c-1,3*z+r-1,lv),{t:tl,i,lv})}
  for(const[a,b]of L.wl){const A=[3*x+a[1]-1,3*z+a[0]-1],B=[3*x+b[1]-1,3*z+b[0]-1];S.wset.add(ge(A[0],A[1],B[0],B[1],lv));
   const mx=(A[0]+B[0])/2*CS,mz=(A[1]+B[1])/2*CS,w=A[0]===B[0]?wb(mx,mz,CS,WT,tl):wb(mx,mz,WT,CS,tl);w.y0=y0;S.walls.push(w)}
  const[px,pz]=cellW(x,z,L.pc);tl.px=px;tl.pz=pz;tl.py=y0;
  const P=(w,h,prop)=>{w.h=h;w.y0=y0;if(prop)w.prop=1;S.walls.push(w);return w};
  if(tl.t==='tower'){P(wb(px,pz,3,3,tl),9).spire=1}
  const pr=(sx,sz,h)=>{P(wb(px,pz,sx,sz,tl),h,1);S.pcell.add(gk(Math.round(px/CS),Math.round(pz/CS),lv))};if(tl.t==='tower')S.pcell.add(gk(Math.round(px/CS),Math.round(pz/CS),lv));
  if(tl.t==='rack')pr(2,.4,2);if(tl.t==='van'){P(wb(px,pz,4.2,2.2,tl),2.4,1);S.pcell.add(gk(Math.round(px/CS),Math.round(pz/CS),lv))}if(tl.t==='organ')pr(2.4,1.2,3.5);if(tl.t==='sentry')pr(.8,.8,2.2);else if(tl.t==='beam')pr(.8,.8,1.6);else if(tl.t==='vend')pr(1.5,.8,2.2);else if(tl.t==='cache'&&!tl.open)pr(1.7,1.7,1.2)
  if(tl.t==='stair'&&L.rd){/* stairs climb straight up to the plate directly above: from the middle of the back cell to the front edge of the centre cell (1.5 cells, one full deck); the landing above has a hole over the centre cell. Walls along both sides and under the top end */
   const[dx,dz]=L.rd,X1=3*x,Z1=3*z,ramp={x0:(X1-dx)*CS,z0:(Z1-dz)*CS,dx,dz,len:1.5*CS};S.cells.get(gk(X1,Z1,lv)).ramp=ramp;S.cells.get(gk(X1-dx,Z1-dz,lv)).ramp=ramp;
   const sx=dz,sz=dx;for(const sd of[-1,1]){/* side walls start a third into the back cell so static walking across the back cell does not snag on their ends */const cx=(X1-dx/12)*CS+sx*sd*(CS/2-.15),cz=(Z1-dz/12)*CS+sz*sd*(CS/2-.15);const sw=P(wb(cx,cz,dx?7/6*CS:.3,dz?7/6*CS:.3,tl),LH+1.2);sw.stairSide=1;sw.ramp=ramp;
    S.wset.add(ge(X1,Z1,X1+sx*sd,Z1+sz*sd,lv))}
   S.wset.add(ge(X1,Z1,X1+dx,Z1+dz,lv));
   tl.top={x:(X1+dx/2)*CS,z:(Z1+dz/2)*CS,lv};
   const up=gk(X1+dx,Z1+dz,lv+1),me=gk(X1,Z1,lv);S.open.add(ge(X1,Z1,X1+dx,Z1+dz,lv+1));
   (S.lk.get(me)||S.lk.set(me,[]).get(me)).push(up);(S.lk.get(up)||S.lk.set(up,[]).get(up)).push(me);if(lv>=FLOORS.length-2)S.stairTop=tl}}
 for(const[kk,cl]of S.cells){const[X,Z]=kk.split(',').map(Number),lv=cl.lv,y0=lv*LH,cx=X*CS,cz=Z*CS;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){if(S.cells.has(gk(X+dx,Z+dz,lv)))continue;
  if(S.open.has(ge(X,Z,X+dx,Z+dz,lv)))continue;/* stair mouth: no rail, no climbing edge */
  const fc=dz?cz+dz*(CS/2-.07):cx+dx*(CS/2-.07),c0=(dz?cx:cz)-CS/2,c1=(dz?cx:cz)+CS/2,ch=!!tileAt((X+dx)*CS,(Z+dz)*CS,lv),ent=!ch&&(cl.t.L.en||[]).some(([i,ex,ez])=>i===cl.i&&ex===dx&&ez===dz),r0=S.rails.length;rseg(S.rails,dz!==0,fc,c0,c1,cl.t);
  for(let q=r0;q<S.rails.length;q++){S.rails[q].y0=y0;S.rails[q].h=3.5;if(ent)S.rails[q].ent=1}
  if(cl.t.t!=='van'&&!cl.ramp&&!(S.cells.get(gk(X+dx,Z+dz,lv-1))||{}).ramp)S.segs.push({x:cx+dx*CS/2,z:cz+dz*CS/2,nx:-dx,nz:-dz,ch,ent,tl:cl.t,lv,y0})}}
 for(const[kk,cl]of S.cells){if(cl.ramp)continue;const[X,Z]=kk.split(',').map(Number),pp=propAt(X,Z,cl.lv);if(pp){const w=wb(pp.ox,pp.oz,pp.ax,pp.az,cl.t);w.h=pp.h;w.prop=1;w.y0=cl.lv*LH;S.walls.push(w)}}
 for(const c of S.cans){const w=wb(c.x,c.z,.9,.9,{t:'plain',born:-9});w.h=1.2;w.prop=1;w.y0=(c.lv||0)*LH;S.walls.push(w);S.pcell.add(gk(Math.round(c.x/CS),Math.round(c.z/CS),c.lv||0))}
 for(const[k,tl]of S.tiles){const[x,z]=k.split(',').map(Number),lv=tl.lv||0;tl.adj=new Set();for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=S.tiles.get(key(x+dx,z+dz,lv));if(n)tl.adj.add(n.t)}
  if(tl.t==='rack'){const n=tl.adj.has('rack')?2:1;for(const sg of S.segs)if(sg.tl===tl&&(sg.ent||sg.ch))sg.hot=n}}
 S.esegs=S.segs.filter(s=>s.ent);S.nEdges=Math.max(4,S.esegs.length);/* static climbs only at open entry edges (and out of chasms) */
 if(S.breaches)S.breaches=S.breaches.filter(b=>S.segs.some(q=>Math.abs(q.x-b.s.x)<.01&&Math.abs(q.z-b.s.z)<.01&&q.nx===b.s.nx&&q.nz===b.s.nz&&q.lv===b.s.lv))}
/* Ground clutter: only on cells with an open edge, pushed against that edge's rail, facing inward, with collision.
   kind: 0 dead monitor, 1 cabinet, 2 low rubble (jumpable), 3 lamp post. Same hash as the floor details in drawTile. */
const PROPD=[[.9,.6,1.6],[.8,.6,1.6],[1.3,.5,.75],[.3,.3,1.5]];// width along edge, depth, height
function propAt(X,Z,lv){lv=lv||0;const hh=((X*73856093)^(Z*19349663)^(lv*83492791))>>>0,dk=hh%9;if(dk<4||dk>6)return null;const cl=S.cells.get(gk(X,Z,lv));if(!cl||cl.ramp)return null;
 const tl=cl.t;if(cl.i===tl.L.pc&&['van','organ','tower','rack','vend','cache','sentry','beam'].includes(tl.t))return null;
 const ed=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dz])=>!S.cells.has(gk(X+dx,Z+dz,lv))&&!S.wset.has(ge(X,Z,X+dx,Z+dz,lv))&&!S.open.has(ge(X,Z,X+dx,Z+dz,lv)));if(!ed.length)return null;
 const[dx,dz]=ed[(hh>>>4)%ed.length],kind=(hh>>>8)%4,[w,d,h]=PROPD[kind],lat=(((hh>>>6)%3)-1)*1.5,out=CS/2-.2-d/2;
 return{ox:X*CS+dx*out+(dz?lat:0),oz:Z*CS+dz*out+(dx?lat:0),sx:dx,sz:dz,fy:Math.atan2(-dx,-dz),kind,ax:dx?d:w,az:dx?w:d,h}}
function cellGraphOK(cells,ws,lv){if(!cells.size)return true;const st=cells.keys().next().value,seen=new Set([st]),q=[st];
 while(q.length){const k=q.pop(),[X,Z]=k.split(',').map(Number);for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const nk=gk(X+dx,Z+dz,lv);if(!cells.has(nk)||seen.has(nk)||ws.has(ge(X,Z,X+dx,Z+dz,lv)))continue;seen.add(nk);q.push(nk)}}return seen.size===cells.size}
function validPlace(c,L){const lv=c.lv||0,cells=new Set([...S.cells.entries()].filter(([,v])=>v.lv===lv).map(([k])=>k)),ws=new Set(S.wset);
 for(let i=0;i<9;i++)if(!L.g[i]){const[r,cc]=rc(i);cells.add(gk(3*c.x+cc-1,3*c.z+r-1,lv))}
 for(const[a,b]of L.wl)ws.add(ge(3*c.x+a[1]-1,3*c.z+a[0]-1,3*c.x+b[1]-1,3*c.z+b[0]-1,lv));if(L.rd&&S.tiles.has(key(c.x,c.z,lv+1)))return false;return cellGraphOK(cells,ws,lv)}
function validAny(L){for(const c of cands()){let l=L;for(let i=0;i<4;i++){if(validPlace(c,l))return true;l=rotL(l)}}return false}
function flow(){const p=S.pl,s=gk(Math.round(p.x/CS),Math.round(p.z/CS),p.lv||0);if(s===S.fk&&S.flow)return;S.fk=s;const F=new Map();S.flow=F;if(!S.cells.has(s))return;F.set(s,null);
 const D=new Map([[s,0]]),open=[s];while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(D.get(open[i])<D.get(open[bi]))bi=i;const k=open[bi];open[bi]=open[open.length-1];open.pop();const dk=D.get(k),[X,Z,L=0]=k.split(',').map(Number);
  const nb=[];for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const nk=gk(X+dx,Z+dz,L);if(S.cells.has(nk)&&!S.wset.has(ge(X,Z,X+dx,Z+dz,L)))nb.push([nk,X+dx,Z+dz])}
  for(const nk of S.lk.get(k)||[]){const[X2,Z2]=nk.split(',').map(Number);if(S.cells.has(nk))nb.push([nk,X2,Z2])}
  for(const[nk,X2,Z2]of nb){const nd=dk+(S.pcell.has(k)?5:1);if(D.has(nk)&&D.get(nk)<=nd)continue;D.set(nk,nd);F.set(nk,[(X+X2)/2*CS,(Z+Z2)/2*CS]);open.push(nk)}}}
function spawnAt(k,sg,q){const er=EN[k].r,b=(sg.lv||0)*LH,e=mk(k,sg.x-sg.nx*(er+.1)+sg.nz*q,b+rnd(-16,-10),sg.z-sg.nz*(er+.1)+sg.nx*q);e.climb=true;e.nx=sg.nx;e.nz=sg.nz;e.lv=sg.lv||0;e.base=b;S.en.push(e)}
/* top of a wall at x,z: stair sides follow the slope (solid steps plus a rail), so they only block up to the rail, never as a tall invisible wall */
function wTop(w,x,z){if(!w.ramp)return(w.y0||0)+(w.h||WH);const r=w.ramp,s=Math.max(0,Math.min(1,((x-r.x0)*r.dx+(z-r.z0)*r.dz)/r.len));return w.y0+LH*s+1.1}
function pushOut(o,r,list,y){let hit=false;for(const w of(list||S.walls)){if(y!=null&&(y>wTop(w,o.x,o.z)||y<(w.y0||0)-1.8||(w.ramp&&y<wTop(w,o.x,o.z)-1.1-2.2)))continue;/* stair sides: you fit under the treads once they are 2.2 above your feet */const qx=Math.max(w.x0,Math.min(o.x,w.x1)),qz=Math.max(w.z0,Math.min(o.z,w.z1)),dx=o.x-qx,dz=o.z-qz,d=Math.hypot(dx,dz);
 if(d<r){hit=true;if(d>1e-4){o.x+=dx/d*(r-d);o.z+=dz/d*(r-d)}else{const a=o.x-w.x0,b=w.x1-o.x,c=o.z-w.z0,e=w.z1-o.z,m=Math.min(a,b,c,e);
  if(m===a)o.x=w.x0-r;else if(m===b)o.x=w.x1+r;else if(m===c)o.z=w.z0-r;else o.z=w.z1+r}}}return hit}
function rayWalls(o,d,maxT){let best=maxT;for(const w of S.walls){let t0=0,t1=best,ok=true;const lo=[w.x0,w.y0||0,w.z0],hi=[w.x1,(w.y0||0)+(w.h||WH),w.z1];
 for(let a=0;a<3;a++){if(Math.abs(d[a])<1e-6){if(o[a]<lo[a]||o[a]>hi[a]){ok=false;break}}else{let ta=(lo[a]-o[a])/d[a],tb=(hi[a]-o[a])/d[a];if(ta>tb){const q=ta;ta=tb;tb=q}
  t0=Math.max(t0,ta);t1=Math.min(t1,tb);if(t0>t1){ok=false;break}}}if(ok&&w.ramp){const P=t=>{const y=o[1]+d[1]*t,tp=wTop(w,o[0]+d[0]*t,o[2]+d[2]*t);return y<=tp&&y>=tp-1.9};ok=P(t0)||P(t1)||P((t0+t1)/2)}if(ok&&t0<best)best=t0}return best}
function rot(){if(S.L)S.L=rotL(S.L);tone(500,.06,'triangle',.04)}
const tileAt=(x,z,L)=>S.tiles.get(key(Math.round(x/T),Math.round(z/T),L));
function fwd(){const c=Math.cos(S.pitch);return[-Math.sin(S.yaw)*c,Math.sin(S.pitch),-Math.cos(S.yaw)*c]}
function eyePos(){return[S.pl.x,S.pl.y+1.6+Math.sin(S.bob*2)*.05,S.pl.z]}
/* empty plate slots next to plates on the deck you are building (S.bdeck) */
function cands(){const lv=S.maxDeck||0,o=new Map();for(const[k,tl]of S.tiles){if((tl.lv||0)!==lv)continue;const[x,z]=k.split(',').map(Number);for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const kk=key(x+dx,z+dz,lv);if(!S.tiles.has(kk))o.set(kk,{k:kk,x:x+dx,z:z+dz,lv})}}return[...o.values()]}

