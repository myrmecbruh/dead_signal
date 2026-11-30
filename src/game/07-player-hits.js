/* ---------- gameplay ---------- */
function hurt(n,fall,sx,sz){if(sx!=null&&n&&!(S.inv>0&&!fall))(S.dmgI||(S.dmgI=[])).push({x:sx,z:sz,n,t:.9,max:.9});if(S.inv>0&&!fall)return;const p=S.pl;p.hp-=n;if(n){try{if(TOUCH&&navigator.vibrate)navigator.vibrate(35)}catch(e){}S.hurtT=.4;S.shake=.22;tone(110,.25,'sawtooth',.09,.4);hiss(.2,.12,600)}
 if(p.hp<=0){if(S.revives>0){S.revives--;p.hp=p.max*.5;S.inv=2;for(const e of S.en){const d=Math.hypot(e.x-p.x,e.z-p.z)||1;if(d<8){damage(e,60);if(!e.climb&&!isBoss(e)){e.x+=(e.x-p.x)/d*3;e.z+=(e.z-p.z)/d*3}}}
  burst(p.x,1,p.z,[.4,.95,1],40,9);toast('Spare life used');tone(300,.8,'sine',.08,3)}else over()}}
function toast(m){$('toast').textContent=m;S.toastT=3}
let AUTOAIM=true;try{AUTOAIM=localStorage.getItem('dc_aa')!=='0'}catch(e){}
function onTarget(w){const eye=eyePos(),f=aimDir(),bt=rayWalls(eye,f,w.melee?w.range*S.reach+1.5:60);for(const e of S.en){if(e.dead||e.y<-1)continue;const r=EN[e.k].r;if(w.melee){const v=sub([e.x,e.y,e.z],eye),l=Math.hypot(...v);if(l-r<w.range*S.reach+.5&&dot(norm(v),f)>.55)return true}else{const tt=raySphere(eye,f,[e.x,e.y,e.z],r+.15);if(tt>0&&tt<bt)return true}}return false}
let DN=false,BATCH=true,AUTOF=false,LOWSHK=false,CB=false,CRT=false;try{CRT=localStorage.getItem('dc_crt')==='1'}catch(e){}try{DN=localStorage.getItem('dc_dn')==='1';BATCH=localStorage.getItem('dc_batch')!=='0';AUTOF=localStorage.getItem('dc_autof')==='1';LOWSHK=localStorage.getItem('dc_lowshk')==='1';CB=localStorage.getItem('dc_cb')==='1'}catch(e){}
const THR=()=>CB?[1,.62,.1]:[1,.12,.22];let VPM=null;
function pdmg(e,n){let m=n;if(e.k==='warden'&&(e.sh==null||e.sh>0)){const fx=Math.sin(e.fa||0),fz=Math.cos(e.fa||0),vx=S.pl.x-e.x,vz=S.pl.z-e.z,l=Math.hypot(vx,vz)||1;if((vx*fx+vz*fz)/l>.25){e.sh=(e.sh==null?140:e.sh)-m;m*=.15;burst(e.x+fx,e.y+.3,e.z+fz,[.5,.9,1],3,3);tone(1200,.04,'square',.02);if(e.sh<=0){burst(e.x,e.y+.5,e.z,[.5,.9,1],24,6);tone(300,.3,'sawtooth',.05,.4);toast('Shield broken')}}}if(S.crit&&Math.random()<S.crit){m*=S.critX;burst(e.x,e.y+1,e.z,[1,.9,.3],5,4)}damage(e,m);if(DN&&m>=1)S.dn.push({x:e.x+rnd(-.3,.3),y:e.y+EN[e.k].r+.3,z:e.z+rnd(-.3,.3),v:Math.round(m),life:.7});
 if(S.arc&&Math.random()<S.arc){let b=null,bd=6;for(const o of S.en){if(o===e||o.dead)continue;const d=Math.hypot(o.x-e.x,o.y-e.y,o.z-e.z);if(d<bd){bd=d;b=o}}
  if(b){damage(b,m*.5);S.lines.push({a:[e.x,e.y,e.z],b:[b.x,b.y,b.z],c:[.6,.8,1],life:.1,max:.1})}}}
function explode(c){const i=S.cans.indexOf(c);if(i<0)return;S.cans.splice(i,1);buildWalls();S.lt.push({x:c.x,y:1.2,z:c.z,r:16,c:[1,.6,.2],life:.5,max:.5});burst(c.x,.8,c.z,[1,.55,.15],40,10);burst(c.x,.8,c.z,[1,.9,.6],15,5);hiss(.6,.3,400);tone(60,.5,'sawtooth',.1,.3);S.shake=Math.max(S.shake,.3);
 for(const e of S.en)if(!e.dead&&Math.hypot(e.x-c.x,e.y-.6,e.z-c.z)<6)damage(e,90*S.dmgMul);
 if(Math.hypot(S.pl.x-c.x,S.pl.z-c.z)<5)hurt(20,0,c.x,c.z);for(const o of S.cans)if(o.fuse==null&&Math.hypot(o.x-c.x,o.z-c.z)<6)o.fuse=.15}
