function stockFor(tl){const it=[],ws=['pistol','scatter','rifle','lance'].filter(w=>!S.weapons.includes(w));if(ws.length)it.push({k:'w',id:ws[Math.random()*ws.length|0],cost:30});
 const pk=['overclock','hot','thick','antenna','stride','feedback'];while(it.length<3){const id=pk[Math.random()*pk.length|0];if(!it.some(i=>i.id===id))it.push({k:'p',id,cost:18+(Math.random()*10|0)})}
 it.push({k:'h',id:'patch',cost:10});return it}
const price=(it,tl)=>Math.max(1,Math.round(it.cost*(1-.15*(tl.rk||0))*(1-S.disc)));
function openShop(tl){S.mode='shop';S.shopT=tl;mdown=false;unlock();renderShop();$('shop').classList.remove('hidden');sfx('booth_open')||tone(700,.1,'triangle',.05)}
function renderShop(){const tl=S.shopT;$('scrap').textContent='You have '+S.coins+' scrap.';
 $('wares').innerHTML=tl.stock.map((it,i)=>{const d=it.k==='h'?{name:'Patch Kit',tag:'Repair',desc:'Restore 40 signal.'}:PERKS[it.id],pc=price(it,tl),ok=!it.sold&&S.coins>=pc&&(it.k!=='w'||PERKS[it.id].ok());
  return`<button class="pick${ok?'':' off'}" data-i="${i}">${icoK(it.k==='h'?'mend':it.id).replace('class="ico"','class="cico"')}<small>${d.tag} · ${it.sold?'sold':pc+' scrap'}</small><b>${d.name}</b><span>${d.desc}</span></button>`}).join('');
 $('wares').querySelectorAll('.pick').forEach(b=>b.onclick=()=>buy(+b.dataset.i));$('reroll').textContent='Reroll · 6 scrap';$('reroll').disabled=S.coins<6}
function buy(i){const tl=S.shopT,it=tl.stock[i],pc=price(it,tl);if(it.sold||S.coins<pc)return;S.scrapOut+=pc;S.picks.push([S.time|0,'shop',it.k==='h'?'patch':it.id]);S.coins-=pc;it.sold=1;if(it.k==='h')S.pl.hp=Math.min(S.pl.max,S.pl.hp+40);else PERKS[it.id].go();sfx('buy')||tone(900,.15,'triangle',.06,1.5);renderShop()}
function closeShop(){$('shop').classList.add('hidden');S.mode='play';lock()}
