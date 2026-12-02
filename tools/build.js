// Stitches src/ back into the single playable index.html.
// Usage: node tools/build.js          -> writes index.html
//        node tools/build.js --check  -> exits 1 if index.html is out of date
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),src=path.join(root,'src');
const strip=s=>s.replace(/\n$/,'');
const files=fs.readdirSync(path.join(src,'game')).filter(f=>f.endsWith('.js')).sort();
const js=files.map(f=>strip(fs.readFileSync(path.join(src,'game',f),'utf8'))).join('\n');
const out=fs.readFileSync(path.join(src,'template.html'),'utf8')
 .replace('@@STYLE@@',()=>strip(fs.readFileSync(path.join(src,'style.css'),'utf8')))
 .replace('@@SCRIPT@@',()=>js);
// v57 and earlier detect updates by matching 'CHANNEL</h1><div class="small" ...>vNN'; keep a hidden copy of the current version in that shape
const ver=(out.match(/SIGNAL<\/h1><div class="small"[^>]*>v(\d+)/)||[])[1];
const out2=out.replace('<!--@@LEGACYVER@@-->',ver?'<!-- legacy update marker: CHANNEL</h1><div class="small">v'+ver+' -->':'');
const dest=path.join(root,'index.html');
if(process.argv.includes('--check')){const ok=fs.readFileSync(dest,'utf8')===out2;console.log(ok?'index.html is up to date':'index.html is OUT OF DATE: run node tools/build.js');process.exit(ok?0:1)}
fs.writeFileSync(dest,out2);console.log('built index.html from '+files.length+' files');
