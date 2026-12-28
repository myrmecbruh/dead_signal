/* ---------- art and audio from assets/ (packed after this script by tools/pack-assets.js) ----------
   The game runs without them: boxes, flat colours and synth tones stand in until each block has loaded, and stay if a browser cannot read one. */
const ASSET={},hasDOM=typeof document!=='undefined'&&!!document.querySelectorAll;
let MODELS=null,TEXOK=0;
function b64(n){const s=ASSET[n];if(!s)return null;const b=atob(s.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function scanAssets(){const done=document.readyState!=='loading';for(const e of document.querySelectorAll('script[data-a]'))if(e.nextElementSibling||done){ASSET[e.dataset.a]=e.textContent;e.remove()}
 try{if(ASSET.models&&!MODELS)loadModels()}catch(e){ASSET.models=''}try{if(ASSET['tex/te']&&!TEXOK)loadTex()}catch(e){}
 if(done)sndInit();else setTimeout(scanAssets,150)}
/* textures: greyscale pictures packed three to a file (see PACK in tools/pack-assets.js), units 0 to 4 */
let texGo=0;function loadTex(){if(!gl||texGo)return;texGo=1;const N=['ta','tb','tc','td','te'];let left=N.length;const ax=gl.getExtension('EXT_texture_filter_anisotropic');
 N.forEach((n,i)=>{const im=new Image();im.onload=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(ax)gl.texParameterf(gl.TEXTURE_2D,ax.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(ax.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));delete ASSET['tex/'+n];if(!--left){TEXOK=1;if(S)S.bsig=null}};
  im.src='data:image/png;base64,'+ASSET['tex/'+n].trim()})}
/* models: one vertex buffer and one index buffer for all of them. MODELS.parts[name][part] = [first index, count, x, y, z of the pivot]; '' is the body */
function loadModels(){if(!gl)return;const u=b64('models');delete ASSET.models;const hl=new DataView(u.buffer).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(u.subarray(4,4+hl))),o=4+hl;
 const vb=gl.createBuffer(),xb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,u.subarray(o,o+h.nv*16),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,xb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,u.subarray(o+h.nv*16,o+h.nv*16+h.ni*2),gl.STATIC_DRAW);bindCube();
 MODELS={vb,xb,pos:h.pos,parts:h.parts};if(S)S.bsig=null}
const MQ=[],ONE=[1,1,1];
/* queue one part. o: p part name, s scale, e brightness of the glowing faces (number or colour), c tint, yr/xr/dx/dy/dz the part's own turn and shift about its pivot */
function mdl(n,x,y,z,ry,o){if(BM===1||!MODELS)return;o=o||{};y+=YOFF;if(CULL&&(x-CX)*(x-CX)+(z-CZ)*(z-CZ)>CULL)return;const q=MODELS.parts[n][o.p||''],s=o.s||1,ca=Math.cos(ry),sa=Math.sin(ry),px=(q[2]+(o.dx||0))*s,py=(q[3]+(o.dy||0))*s,pz=(q[4]+(o.dz||0))*s,
  a=ry+(o.yr||0),b=o.xr||0,c=Math.cos(a),d=Math.sin(a),f=Math.cos(b),g=Math.sin(b),k=s*MODELS.pos,e=o.e==null?1:o.e;
 MQ.push({q,w:o.w?9:0,c:o.c||ONE,e:e.length?e:[e,e,e],m:new Float32Array([c*k,0,-d*k,0,d*g*k,f*k,c*g*k,0,d*f*k,-g*k,c*f*k,0,x+ca*px+sa*pz,y+py,z-sa*px+ca*pz,1])})}
function mflush(){if(!MQ.length)return;gl.bindBuffer(gl.ARRAY_BUFFER,MODELS.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,MODELS.xb);
 gl.vertexAttribPointer(aP,3,gl.SHORT,true,16,0);gl.vertexAttribPointer(aN,3,gl.BYTE,true,16,8);gl.vertexAttribPointer(aC,3,gl.UNSIGNED_BYTE,true,16,12);gl.vertexAttribPointer(aE,1,gl.UNSIGNED_BYTE,true,16,15);gl.enableVertexAttribArray(aC);gl.enableVertexAttribArray(aE);
 gl.uniform1f(U.uA,2);gl.uniform1f(U.A,1);for(const m of MQ){gl.uniform1f(U.uMat,m.w);gl.uniformMatrix4fv(U.M,false,m.m);gl.uniform3fv(U.C,m.c);gl.uniform3fv(U.E,m.e);gl.drawElements(gl.TRIANGLES,m.q[1],gl.UNSIGNED_SHORT,m.q[0]*2);DC++}
 MQ.length=0;LMAT=0;gl.uniform1f(U.uMat,0);gl.uniform1f(U.uA,0);gl.disableVertexAttribArray(aC);gl.disableVertexAttribArray(aE);gl.vertexAttrib3f(aC,0,0,0);gl.vertexAttrib3f(aE,0,0,0);bindCube()}
/* ---- sound effects ---- */
const SG={swing:.35,swing_hit:.6,tuner:.4,scatter:.55,carrier:.28,hit:.2,kill:.4,hurt:.8,lance_charge:.3,lance_fire:.6,dash:.5,jump:.2,land:.35,pickup_shard:.3,pickup_scrap:.22,breach:.8,place:.5,levelup:.7,grenade_throw:.35,grenade_burst:.75,barrel:.75,spike:.4,shock:.4,organ_chord:.35,booth_open:.7,buy:.8,crate_open:.6,boss_in:.8,boss_down:.9,floor_up:.8,surface:.7,ui_click:.22,ui_back:.22};
const SB={},SL={},SGAP={hit:.07,pickup_shard:.05,pickup_scrap:.05,shock:.1,spike:.1};let SVC=0,sndGo=0,HUM=null;
function dec(u,ok){try{const p=AC.decodeAudioData(u.buffer,ok,()=>{});if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function sndInit(){if(sndGo||!AC||!ASSET['sfx/ui_click'])return;sndGo=1;for(const k of Object.keys(ASSET))if(k.startsWith('sfx/')){const n=k.slice(4),b=n.replace(/_\d$/,'');dec(b64(k),q=>{if(n==='amb_hum'){HUM=AC.createGain();HUM.gain.value=.0;const s=AC.createBufferSource();s.buffer=q;s.loop=true;s.connect(HUM).connect(MG);s.start();if(BHUM)BHUM.gain.value=0}else(SB[b]||(SB[b]=[])).push(q)});delete ASSET[k]}}
/* play an effect; false when it is not loaded, so callers can fall back to tone() and hiss(). o: v volume, r pitch, x/z where in the world (quieter with distance, panned) */
function sfx(n,o){const L=AC&&SB[n];if(!L||!L.length)return false;o=o||{};const t=AC.currentTime;if(t-(SL[n]??-9)<(SGAP[n]||.04)||SVC>=28)return true;let v=(o.v||1)*(SG[n]||.4),pan=0;
 if(o.x!=null){const dx=o.x-S.pl.x,dz=o.z-S.pl.z,d=Math.hypot(dx,dz);v/=1+d*d/150;if(d>1)pan=.7*(dx*Math.cos(S.yaw)-dz*Math.sin(S.yaw))/d;if(v<.012)return true}SL[n]=t;
 const s=AC.createBufferSource(),g=AC.createGain();s.buffer=L[RND0()*L.length|0];s.playbackRate.value=(o.r||1)*(n.startsWith('ui_')||o.r?1:.96+RND0()*.08);g.gain.value=v;s.connect(g);if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;g.connect(p).connect(MG)}else g.connect(MG);SVC++;s.onended=()=>{SVC--};s.start();return s}
/* ---- music: one track per floor, plus title, boss and surface. The floor tracks share key, tempo and length, so they cross over at the same bar ---- */
let MU=null,MUG=null,MWANT='',MVOL=.7;try{MVOL=+(localStorage.getItem('dc_mvol')??.7)}catch(e){}const MB=[];
function musGet(n,cb){const h=MB.find(m=>m.n===n);if(h){if(h.b)cb(h.b);return}const m={n,b:null};MB.push(m);while(MB.length>3)MB.splice(MB.findIndex(q=>q!==m&&q.n!==(MU&&MU.n)),1);/* a decoded minute is about 22 MB, so keep three */dec(b64('music/'+n),b=>{m.b=b;cb(b)})}
function musWant(){if(!S||S.mode==='demo')return'title';if(S.won)return'surface';if(S.mode==='over')return'title';return S.boss&&!S.boss.dead?'boss':'b'+Math.max(1,6-S.floor)}
function musUpdate(){sndInit();if(!AC||!ASSET['music/title'])return;const t=AC.currentTime;if(!MUG){MUG=AC.createGain();MUG.gain.value=0;MUG.connect(MG)}
 MUG.gain.setTargetAtTime(MVOL*(S&&['pause','lvl','shop','intro'].includes(S.mode)?.5:1),t,.25);if(HUM)HUM.gain.setTargetAtTime(S&&S.mode==='play'?.012:0,t,.5);
 const w=musWant();if(w!==MWANT){MWANT=w}if(MU&&MU.n===w)return;musGet(w,b=>{if(MWANT!==w||(MU&&MU.n===w))return;const t=AC.currentTime,fl=n=>/^b\d$/.test(n),off=MU&&fl(MU.n)&&fl(w)?(t-MU.t0)%b.duration:0,X=w==='boss'?.8:2.5,s=AC.createBufferSource(),a=AC.createGain(),z=AC.createGain();
  if(MU){MU.z.gain.setValueAtTime(1,t);MU.z.gain.linearRampToValueAtTime(0,t+X);MU.s.stop(t+X+.1)}
  s.buffer=b;s.loop=w!=='surface';a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(1,t+(MU||w==='boss'?X:.3));s.connect(a).connect(z).connect(MUG);s.start(t,off);MU={n:w,s,z,t0:t-off}})}
if(hasDOM){scanAssets();const w=()=>{audio();if(AC&&AC.state==='suspended'&&!document.hidden)AC.resume();sndInit()};for(const ev of['pointerup','touchend','keydown'])addEventListener(ev,w);
 addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&!b.closest('#tc'))sfx(['back','leave','bdone'].includes(b.id)?'ui_back':'ui_click')});
 document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume()})}
