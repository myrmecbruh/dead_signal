// Stitches src/ back into the single playable index.html.
// Usage: node tools/build.js          -> writes index.html
//        node tools/build.js --check  -> exits 1 if index.html is out of date
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),src=path.join(root,'src');
const strip=s=>s.replace(/\n$/,''),read=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');// Windows checkouts have CRLF
const files=fs.readdirSync(path.join(src,'game')).filter(f=>f.endsWith('.js')).sort();
const js=files.map(f=>strip(read(path.join(src,'game',f)))).join('\n');
const out=read(path.join(src,'template.html'))
 .replace('@@STYLE@@',()=>strip(read(path.join(src,'style.css'))))
 .replace('@@SCRIPT@@',()=>js)
 .replace('@@ASSETS@@',()=>require('./pack-assets.js')(root));
// v57 and earlier detect updates by matching 'CHANNEL</h1><div class="small" ...>vNN'; keep a hidden copy of the current version in that shape
const ver=(out.match(/SIGNAL<\/h1><div class="small"[^>]*>v(\d+)/)||[])[1];
const out2=out.replace('<!--@@LEGACYVER@@-->',ver?'<!-- legacy update marker: CHANNEL</h1><div class="small">v'+ver+' -->':'');
const dest=path.join(root,'index.html');
if(process.argv.includes('--check')){const ok=read(dest)===out2;console.log(ok?'index.html is up to date':'index.html is OUT OF DATE: run node tools/build.js');process.exit(ok?0:1)}
fs.writeFileSync(dest,out2);console.log('built index.html from '+files.length+' files and assets/, '+(out2.length/1048576).toFixed(1)+' MB');
