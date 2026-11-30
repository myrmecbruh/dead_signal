const fs=require('fs');const html=fs.readFileSync(process.argv[2],'utf8');
let js=html.match(/<script>([\s\S]*?)<\/script>/g).pop().replace(/^<script>|<\/script>$/g,'');
js=js.replace(/\}\s*$/,'globalThis.__T={get S(){return S},set S(v){S=v},start,update,render,levelUp,choose,place,hud,closeShop,openShop,buy,damage,fire:w=>fire(WEAP[w]),over,drawArch,demo,pause};}');
const noop=()=>{};const P=()=>new Proxy(function(){},{get:(t,k)=>typeof k==='string'&&/^[A-Z_0-9]+$/.test(k)?1:k==='createImageData'?(()=>({data:new Uint8ClampedArray(160*90*4)})):(k==='getAttribLocation'?()=>0:P()),apply:()=>P()});
const els={};function el(id){return els[id]||(els[id]={id,style:{},classList:{_s:new Set(),add(c){this._s.add(c)},remove(c){this._s.delete(c)},toggle(c,v){v?this._s.add(c):this._s.delete(c)},contains(c){return this._s.has(c)}},textContent:'',innerHTML:'',disabled:false,firstChild:{textContent:''},querySelectorAll:()=>[],querySelector:()=>({focus:noop,textContent:''}),getContext:(t)=>P(),requestPointerLock:()=>Promise.resolve(),addEventListener:noop,insertAdjacentHTML:noop})}
globalThis.document={getElementById:el,addEventListener:noop,exitPointerLock:noop,pointerLockElement:null};
globalThis.addEventListener=noop;globalThis.innerWidth=1280;globalThis.innerHeight=720;globalThis.devicePixelRatio=1;
let raf=null;globalThis.requestAnimationFrame=f=>{raf=f};globalThis.localStorage={getItem:k=>k.startsWith('dc_seen_')?'1':null,setItem:noop};
globalThis.performance={now:()=>Date.now()};globalThis.setTimeout=(f)=>f();
eval(js);const T=globalThis.__T;
let errs=0;const EN_fly=e=>e.k==='spit'||e.k==='boss';
for(const ch of ['lineman']){
 T.start(ch);let S=T.S;S.pl.hp=1e9;S.pl.max=1e9;
 for(let f=0;f<3000;f++){
  try{
   if(S.mode==='lvl'){const o=S.opts[Math.random()*S.opts.length|0];document.getElementById('cards').classList.remove('wait');T.choose(o)}
   if(S.mode==='place'){T.update(1/60);S.mouse=[Math.random()*1280,Math.random()*720];T.update(1/60);T.render(f*16);if(S.sel){S.placeAt=0;T.place();}if(S.mode==='place'){/*try others*/for(const c of S.cands){S.sel=c;for(let r=0;r<4&&S.mode==='place';r++){if(T.place())break;S.L&&(S.L=(()=>{return S.L})())}}}
    if(S.mode==='place'){console.log('STUCK place',S.placing);S.mode='play'}}
   if(S.mode==='shop')T.closeShop();
   if(S.mode==='play'){S.xp+=.03;if(f%7===0&&S.en.length){T.damage(S.en[Math.random()*S.en.length|0],40)}if(f%30===0)T.fire(S.weapons[f%S.weapons.length]);if(f%200===0&&S.near)T.openShop(S.near);T.update(1/60);if(f%5===0)T.render(f*16);if(f%10===0)T.hud()}
   if(S.mode==='over'){console.log('over');break}
  }catch(e){errs++;console.log('ERR',ch,f,S.mode,e.stack.split('\n').slice(0,3).join(' | '));if(errs>5)process.exit(1)}
 }
 const gr=S.en.filter(e=>!e.climb&&!EN_fly(e)).length;console.log(ch,'ground',gr,'t',S.time.toFixed(0),'lvl',S.lvl,'tiles',S.tiles.size,'en',S.en.length,'kills',S.kills,'cells',S.cells.size,'segs',S.segs.length,'breach',S.breaches.length);
}
T.pause();console.log('pinfo ok');T.S.mode='play';T.S.time=400;T.S.kills=300;T.over();console.log('over ok, mode',T.S.mode);T.demo();console.log('demo tiles',T.S.tiles.size);
