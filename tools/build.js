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
const dest=path.join(root,'index.html');
if(process.argv.includes('--check')){const ok=fs.readFileSync(dest,'utf8')===out;console.log(ok?'index.html is up to date':'index.html is OUT OF DATE: run node tools/build.js');process.exit(ok?0:1)}
fs.writeFileSync(dest,out);console.log('built index.html from '+files.length+' files');
