const WH=1,WT=.5,DIRS=[[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]];
function wb(cx,cz,sx,sz,tl){return{cx,cz,sx,sz,x0:cx-sx/2,x1:cx+sx/2,z0:cz-sz/2,z1:cz+sz/2,tl}}
const CS=T/3;
const rc=i=>[i/3|0,i%3],ri=(r,c)=>r*3+c,rot1=([r,c])=>[c,2-r],gk=(X,Z)=>X+','+Z;
const ge=(a,b,c,d)=>(a<c||(a===c&&b<d))?a+','+b+'|'+c+','+d:c+','+d+'|'+a+','+b;
const ek=(a,b)=>{const s=ri(a[0],a[1]),t=ri(b[0],b[1]);return Math.min(s,t)+'-'+Math.max(s,t)};
const TPLS=[[["...","...","..."],[]],[["...",".X.","..."],[]],[["X..","...","..X"],[]],[["..X","...","..."],[["h",0,0],["v",1,1]]],
 [["XXX","...","XXX"],[]],[["X.X","...","X.X"],[]],[["...","...","XXX"],[["h",0,1]]],[["...","...","..."],[["v",0,0],["v",1,0],["v",1,1],["v",2,1]]],
 [["...","...","..."],[["h",0,1],["v",1,0],["v",1,1]]],[["XX.","X..","..."],[["v",2,0]]],[["..X","...","X.."],[["h",0,0],["h",1,2]]],[["X.X","X.X","..."],[]]];
const TPL=TPLS.map(([g,w])=>({g:g.join('').split('').map(ch=>ch==='X'?1:0),wl:w.map(([t,r,c])=>t==='h'?[[r,c],[r+1,c]]:[[r,c],[r,c+1]])}));
function lconn(g,wl){const fl=[];for(let i=0;i<9;i++)if(!g[i])fl.push(i);if(!fl.length)return false;const W=new Set(wl.map(([a,b])=>ek(a,b))),seen=new Set([fl[0]]),q=[fl[0]];
 while(q.length){const i=q.pop(),[r,c]=rc(i);for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){const r2=r+dr,c2=c+dc;if(r2<0||r2>2||c2<0||c2>2)continue;const j=ri(r2,c2);if(g[j]||seen.has(j)||W.has(ek([r,c],[r2,c2])))continue;seen.add(j);q.push(j)}}return seen.size===fl.length}
function rotL(L){const g=Array(9);for(let i=0;i<9;i++)g[ri(...rot1(rc(i)))]=L.g[i];return{g,wl:L.wl.map(([a,b])=>[rot1(a),rot1(b)]),pc:ri(...rot1(rc(L.pc))),cn:L.cn.map(i=>ri(...rot1(rc(i)))),en:(L.en||[]).map(([i,dx,dz])=>[ri(...rot1(rc(i))),-dz,dx])}}
const PADS=['mend','amp','pulse','snare','spike'];
const COMBOS=[['sentry','sentry','Crossfire: masts fire 30% faster'],['beam','amp','Overdrive: Arc Lamp +60% damage, but it burns you up close'],['mend','mend','Resonance: healing ×1.5'],
 ['snare','pulse','Feedback: Shock Plate +50% damage'],['spike','snare','Meat grinder: spikes +50% damage'],['pulse','cache','Short fuse: shockwaves set off nearby canisters'],['rack','rack','Arsenal: racks draw double breaches'],['pad','spike','Drop zone: landing from a jump pad slams static around you'],['organ','mend','Hymn: the organ heals 3× more'],['tower','tower','Relay chain: spires fire twice as fast'],['tower','amp','Boosted relay: spire beam +60% damage']];
const adjHas=(tl,ty)=>tl.adj&&tl.adj.has(ty);
function genLayout(type){for(let n=0;n<60;n++){let g,wl;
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
function floorAt(x,z){const c=S.cells&&S.cells.get(gk(Math.round(x/CS),Math.round(z/CS)));return c?c.t:null}
function rseg(out,hz,fc,c0,c1,tl){if(c1-c0<.1)return;const m=(c0+c1)/2,L=c1-c0;out.push(hz?wb(m,fc,L,.14,tl):wb(fc,m,.14,L,tl))}
function buildWalls(){S.walls=[];S.rails=[];S.cells=new Map();S.wset=new Set();S.segs=[];S.fk=null;S.pcell=new Set();
 for(const[k,tl]of S.tiles){const[x,z]=k.split(',').map(Number),L=tl.L;
  for(let i=0;i<9;i++)if(!L.g[i]){const[r,c]=rc(i);S.cells.set(gk(3*x+c-1,3*z+r-1),{t:tl,i})}
  for(const[a,b]of L.wl){const A=[3*x+a[1]-1,3*z+a[0]-1],B=[3*x+b[1]-1,3*z+b[0]-1];S.wset.add(ge(A[0],A[1],B[0],B[1]));
   const mx=(A[0]+B[0])/2*CS,mz=(A[1]+B[1])/2*CS;S.walls.push(A[0]===B[0]?wb(mx,mz,CS,WT,tl):wb(mx,mz,WT,CS,tl))}
  const[px,pz]=cellW(x,z,L.pc);tl.px=px;tl.pz=pz;
  if(tl.t==='tower'){const w=wb(px,pz,3,3,tl);w.h=9;w.spire=1;S.walls.push(w)}
  const pr=(sx,sz,h)=>{const w=wb(px,pz,sx,sz,tl);w.h=h;w.prop=1;S.walls.push(w);S.pcell.add(gk(Math.round(px/CS),Math.round(pz/CS)))};if(tl.t==='tower')S.pcell.add(gk(Math.round(px/CS),Math.round(pz/CS)));
  if(tl.t==='rack')pr(2,.4,2);if(tl.t==='van'){const w=wb(px,pz,4.2,2.2,tl);w.h=2.4;w.prop=1;S.walls.push(w);S.pcell.add(gk(Math.round(px/CS),Math.round(pz/CS)))}if(tl.t==='organ')pr(2.4,1.2,3.5);if(tl.t==='sentry')pr(.8,.8,2.2);else if(tl.t==='beam')pr(.8,.8,1.6);else if(tl.t==='vend')pr(1.5,.8,2.2);else if(tl.t==='cache'&&!tl.open)pr(1.7,1.7,1.2)}
 for(const[kk,cl]of S.cells){const[X,Z]=kk.split(',').map(Number),cx=X*CS,cz=Z*CS;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){if(S.cells.has(gk(X+dx,Z+dz)))continue;
  const fc=dz?cz+dz*(CS/2-.07):cx+dx*(CS/2-.07),c0=(dz?cx:cz)-CS/2,c1=(dz?cx:cz)+CS/2,ch=!!tileAt((X+dx)*CS,(Z+dz)*CS),ent=!ch&&(cl.t.L.en||[]).some(([i,ex,ez])=>i===cl.i&&ex===dx&&ez===dz),r0=S.rails.length;rseg(S.rails,dz!==0,fc,c0,c1,cl.t);if(ent&&S.rails.length>r0)S.rails[r0].ent=1;
  if(cl.t.t!=='van')S.segs.push({x:cx+dx*CS/2,z:cz+dz*CS/2,nx:-dx,nz:-dz,ch,ent,tl:cl.t})}}
 for(const[kk,cl]of S.cells){const[X,Z]=kk.split(',').map(Number),pp=propAt(X,Z);if(pp){const w=wb(pp.ox,pp.oz,pp.ax,pp.az,cl.t);w.h=pp.h;w.prop=1;S.walls.push(w)}}
 for(const c of S.cans){const w=wb(c.x,c.z,.9,.9,{t:'plain',born:-9});w.h=1.2;w.prop=1;S.walls.push(w);S.pcell.add(gk(Math.round(c.x/CS),Math.round(c.z/CS)))}
 for(const[k,tl]of S.tiles){const[x,z]=k.split(',').map(Number);tl.adj=new Set();for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=S.tiles.get(key(x+dx,z+dz));if(n)tl.adj.add(n.t)}
  if(tl.t==='rack'){const n=tl.adj.has('rack')?2:1;for(const sg of S.segs)if(sg.tl===tl&&(sg.ent||sg.ch))sg.hot=n}}
 S.esegs=S.segs.filter(s=>s.ent);S.nEdges=Math.max(4,S.esegs.length);// static climbs only at open entry edges (and out of chasms)
 if(S.breaches)S.breaches=S.breaches.filter(b=>S.segs.some(q=>Math.abs(q.x-b.s.x)<.01&&Math.abs(q.z-b.s.z)<.01&&q.nx===b.s.nx&&q.nz===b.s.nz))}
/* Ground clutter: only on cells with an open edge, pushed against that edge's rail, facing inward, with collision.
   kind: 0 dead monitor, 1 cabinet, 2 low rubble (jumpable), 3 lamp post. Same hash as the floor details in drawTile. */
const PROPD=[[.9,.6,1.6],[.8,.6,1.6],[1.3,.5,.75],[.3,.3,1.5]];// width along edge, depth, height
function propAt(X,Z){const hh=((X*73856093)^(Z*19349663))>>>0,dk=hh%9;if(dk<4||dk>6)return null;const cl=S.cells.get(gk(X,Z));if(!cl)return null;
 const tl=cl.t;if(cl.i===tl.L.pc&&['van','organ','tower','rack','vend','cache','sentry','beam'].includes(tl.t))return null;
 const ed=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dz])=>!S.cells.has(gk(X+dx,Z+dz))&&!S.wset.has(ge(X,Z,X+dx,Z+dz)));if(!ed.length)return null;
 const[dx,dz]=ed[(hh>>>4)%ed.length],kind=(hh>>>8)%4,[w,d,h]=PROPD[kind],lat=(((hh>>>6)%3)-1)*1.5,out=CS/2-.2-d/2;
 return{ox:X*CS+dx*out+(dz?lat:0),oz:Z*CS+dz*out+(dx?lat:0),sx:dx,sz:dz,fy:Math.atan2(-dx,-dz),kind,ax:dx?d:w,az:dx?w:d,h}}
function cellGraphOK(cells,ws){if(!cells.size)return true;const st=cells.keys().next().value,seen=new Set([st]),q=[st];
 while(q.length){const k=q.pop(),[X,Z]=k.split(',').map(Number);for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const nk=gk(X+dx,Z+dz);if(!cells.has(nk)||seen.has(nk)||ws.has(ge(X,Z,X+dx,Z+dz)))continue;seen.add(nk);q.push(nk)}}return seen.size===cells.size}
function validPlace(c,L){const cells=new Set(S.cells.keys()),ws=new Set(S.wset);
 for(let i=0;i<9;i++)if(!L.g[i]){const[r,cc]=rc(i);cells.add(gk(3*c.x+cc-1,3*c.z+r-1))}
 for(const[a,b]of L.wl)ws.add(ge(3*c.x+a[1]-1,3*c.z+a[0]-1,3*c.x+b[1]-1,3*c.z+b[0]-1));return cellGraphOK(cells,ws)}
function validAny(L){for(const c of cands()){let l=L;for(let i=0;i<4;i++){if(validPlace(c,l))return true;l=rotL(l)}}return false}
function flow(){const p=S.pl,s=gk(Math.round(p.x/CS),Math.round(p.z/CS));if(s===S.fk&&S.flow)return;S.fk=s;const F=new Map();S.flow=F;if(!S.cells.has(s))return;F.set(s,null);
 const D=new Map([[s,0]]),open=[s];while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(D.get(open[i])<D.get(open[bi]))bi=i;const k=open[bi];open[bi]=open[open.length-1];open.pop();const dk=D.get(k),[X,Z]=k.split(',').map(Number);
  for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const nk=gk(X+dx,Z+dz);if(!S.cells.has(nk)||S.wset.has(ge(X,Z,X+dx,Z+dz)))continue;const nd=dk+(S.pcell.has(k)?5:1);if(D.has(nk)&&D.get(nk)<=nd)continue;D.set(nk,nd);F.set(nk,[(X+dx/2)*CS,(Z+dz/2)*CS]);open.push(nk)}}}
function spawnAt(k,sg,q){const er=EN[k].r,e=mk(k,sg.x-sg.nx*(er+.1)+sg.nz*q,rnd(-16,-10),sg.z-sg.nz*(er+.1)+sg.nx*q);e.climb=true;e.nx=sg.nx;e.nz=sg.nz;S.en.push(e)}
function pushOut(o,r,list,y){let hit=false;for(const w of(list||S.walls)){if(y!=null&&y>(w.h||WH))continue;const qx=Math.max(w.x0,Math.min(o.x,w.x1)),qz=Math.max(w.z0,Math.min(o.z,w.z1)),dx=o.x-qx,dz=o.z-qz,d=Math.hypot(dx,dz);
 if(d<r){hit=true;if(d>1e-4){o.x+=dx/d*(r-d);o.z+=dz/d*(r-d)}else{const a=o.x-w.x0,b=w.x1-o.x,c=o.z-w.z0,e=w.z1-o.z,m=Math.min(a,b,c,e);
  if(m===a)o.x=w.x0-r;else if(m===b)o.x=w.x1+r;else if(m===c)o.z=w.z0-r;else o.z=w.z1+r}}}return hit}
function rayWalls(o,d,maxT){let best=maxT;for(const w of S.walls){let t0=0,t1=best,ok=true;const lo=[w.x0,0,w.z0],hi=[w.x1,w.h||WH,w.z1];
 for(let a=0;a<3;a++){if(Math.abs(d[a])<1e-6){if(o[a]<lo[a]||o[a]>hi[a]){ok=false;break}}else{let ta=(lo[a]-o[a])/d[a],tb=(hi[a]-o[a])/d[a];if(ta>tb){const q=ta;ta=tb;tb=q}
  t0=Math.max(t0,ta);t1=Math.min(t1,tb);if(t0>t1){ok=false;break}}}if(ok&&t0<best)best=t0}return best}
function rot(){if(S.L)S.L=rotL(S.L);tone(500,.06,'triangle',.04)}
const tileAt=(x,z)=>S.tiles.get(key(Math.round(x/T),Math.round(z/T)));
function fwd(){const c=Math.cos(S.pitch);return[-Math.sin(S.yaw)*c,Math.sin(S.pitch),-Math.cos(S.yaw)*c]}
function eyePos(){return[S.pl.x,S.pl.y+1.6+Math.sin(S.bob*2)*.05,S.pl.z]}
function cands(){const o=new Map();for(const k of S.tiles.keys()){const[x,z]=k.split(',').map(Number);for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const kk=key(x+dx,z+dz);if(!S.tiles.has(kk))o.set(kk,{k:kk,x:x+dx,z:z+dz})}}return[...o.values()]}

