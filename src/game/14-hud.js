const nctx=$('noise').getContext('2d'),nid=nctx.createImageData(160,90),mctx=$('mini').getContext('2d');
const DNE=[];function drawDN(){const box2=$('dnl');while(DNE.length<24){const sp=document.createElement('span');box2.appendChild(sp);DNE.push(sp)}
 for(const d of S.dn)d.life-=1/60;S.dn=S.dn.filter(d=>d.life>0).slice(-24);
 for(let i=0;i<24;i++){const sp=DNE[i],d=S.dn[i];if(!d||!VPM||S.mode!=='play'){sp.style.display='none';continue}const M=VPM,y=d.y+(.7-d.life)*1.2,cx=M[0]*d.x+M[4]*y+M[8]*d.z+M[12],cy=M[1]*d.x+M[5]*y+M[9]*d.z+M[13],cw=M[3]*d.x+M[7]*y+M[11]*d.z+M[15];
  if(cw<=.1){sp.style.display='none';continue}sp.style.display='';sp.style.left=((cx/cw*.5+.5)*innerWidth)+'px';sp.style.top=((1-(cy/cw*.5+.5))*innerHeight)+'px';sp.style.opacity=Math.min(1,d.life*2);sp.textContent=d.v}}
function hud(){if(document.createElement)drawDN();touchUI();const p=S.pl,ov=S.mode==='place';$('xh').classList.toggle('on',!!S.onT);if(document.body)document.body.classList.toggle('placing',ov);$('xh').style.display=ov?'none':'';cv.style.cursor=ov?'pointer':'crosshair';$('tm').textContent=fmt(S.time);$('kl').textContent=S.kills+' cleared · '+CHARS[S.char].name;$('cn').textContent=S.coins+' scrap';
 $('toast').classList.toggle('hidden',!(S.toastT>0));const pr=S.near&&S.mode==='play';$('prompt').classList.toggle('hidden',!pr);if(pr)$('prompt').textContent='F · Swap Booth';$('hpn').textContent=Math.max(0,Math.ceil(p.hp))+' / '+p.max;
 $('hp').style.width=Math.max(0,p.hp/p.max*100)+'%';$('lv').textContent=S.lvl;$('chn').textContent='CH '+String(S.lvl).padStart(2,'0');$('chn').style.opacity=.75+.25*Math.random();$('xp').style.width=Math.min(100,S.xp/S.need*100)+'%';
 const wl=S.weapons.map((w,i)=>`<div class="w${i===S.wi?' on':''}">${i+1} ${WEAP[w].name}</div>`).join('')+`<div class="w${S.dashCd<=0?' on':''}">E Dash${S.dashCd>0?' '+S.dashCd.toFixed(1):''}</div>`;
 const bs=!!(S.boss&&!S.boss.dead);$('bossw').classList.toggle('hidden',!bs);if(bs)$('bb').style.width=Math.max(0,S.boss.hp/S.boss.max*100)+'%';$('warn').classList.toggle('hidden',!(S.warnT>0));if($('wl').innerHTML!==wl)$('wl').innerHTML=wl;
 const ch=(S.pilotOn?'<span class="chip" style="color:#ffb36b">PILOT LIGHT</span>':'')+(S.calm?'<span class="chip" style="color:#5ce1e6">SIGNAL CLEAR</span>':'')+(S.onCor?`<span class="chip" style="color:#ff3d6e">RECLAIMING ${Math.floor((S.onCor.cl||0)/3*100)}%</span>`:'')+(S.revives?`<span class="chip" style="color:#5ce1e6">SPARE LIFE</span>`:'')+(S.amp?`<span class="chip" style="color:#ff9a3d">GAIN ×${S.ampM.toFixed(1)}</span>`:'')+(S.mend?'<span class="chip" style="color:#5cf27a">WARM TONE</span>':'');if($('chips').innerHTML!==ch)$('chips').innerHTML=ch;
 $('hurt').style.opacity=S.hurtT*2+(p.hp<p.max*.3?.25+.1*Math.sin(performance.now()/150):0);
 const m=mctx,s=1.3;m.clearRect(0,0,150,150);m.save();m.beginPath();m.arc(75,75,74,0,7);m.clip();m.translate(75,75);m.rotate(S.yaw);
 for(const[kk,cl]of S.cells){const[X,Z]=kk.split(',').map(Number),tl=cl.t;m.fillStyle=tl.cor?'#6a0f22':`rgb(${TILES[tl.t].ac.map(v=>v*200|0)})`;m.fillRect((X*CS-p.x-CS/2)*s,(Z*CS-p.z-CS/2)*s,CS*s-1,CS*s-1)}
 for(const e of S.en){if(e.y<-1&&!e.climb)continue;m.fillStyle=e.climb||e.k==='spit'||isBoss(e)?(CB?'#ffb020':'#ff3d6e'):'#e8e2d6';const r=e.k==='boss'?7:e.k==='husk'?3:2;m.fillRect((e.x-p.x)*s-r/2,(e.z-p.z)*s-r/2,r,r)}
 m.restore();m.fillStyle='#5ce1e6';m.beginPath();m.moveTo(75,68);m.lineTo(80,80);m.lineTo(70,80);m.fill()}
function noise(){const d=nid.data;for(let i=0;i<d.length;i+=4){const v=Math.random()*255;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}nctx.putImageData(nid,0,0)}

