// Draws the home-screen icons (static + one CRT eye) into icons/. Needs Playwright.
// Usage: node tools/make-icons.js
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage();const out=path.join(__dirname,'..','icons');
for(const [name,S] of [['icon-512.png',512],['icon-192.png',192],['apple-touch-icon.png',180]]){
 const data=await p.evaluate(S=>{const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
  g.fillStyle='#0b0812';g.fillRect(0,0,S,S);const px=Math.max(2,S/64|0);
  for(let y=0;y<S;y+=px)for(let x=0;x<S;x+=px){const dx=x/S-.5,dy=y/S-.5,d=Math.hypot(dx,dy*1.15),k=Math.max(0,1-d/.42);if(R()<.25+.6*k){const v=60+R()*210*k+40*R();g.fillStyle=`rgba(${v|0},${v|0},${(v*1.05)|0},${.35+.6*k})`;g.fillRect(x,y,px,px)}}
  const cx=S/2,cy=S/2,r=S*.13;g.fillStyle='rgba(0,0,0,.85)';g.beginPath();g.ellipse(cx,cy,r*1.9,r*1.7,0,0,7);g.fill();
  g.globalCompositeOperation='lighter';for(const[col,ox]of[['rgba(255,40,60,.95)',0],['rgba(255,20,20,.55)',r*.18],['rgba(60,60,255,.22)',-r*.18]]){const gr=g.createRadialGradient(cx+ox,cy,0,cx+ox,cy,r*1.5);gr.addColorStop(0,col);gr.addColorStop(.45,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.ellipse(cx+ox,cy,r*1.5,r*1.25,0,0,7);g.fill()}
  g.globalCompositeOperation='source-over';g.fillStyle='rgba(0,0,0,.35)';for(let y=0;y<S;y+=px*2)g.fillRect(0,y,S,px*.8);
  return c.toDataURL('image/png').split(',')[1]},S);
 fs.writeFileSync(path.join(out,name),Buffer.from(data,'base64'))}
await b.close();console.log('icons written')})();
