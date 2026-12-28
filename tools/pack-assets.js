// Turns assets/ into data blocks that sit after the game script in index.html (used by build.js).
//  models: every .glb merged into one vertex buffer and one index buffer that go to the graphics card as they are
//  textures: greyscale pictures packed three to a file, one per colour channel, so the shader needs few samplers
//  sounds and music: the .ogg files unchanged
// Each block is <script type="text/plain" data-a="name">base64</script>. src/game/03b-assets.js reads them.
const fs=require('fs'),path=require('path'),zlib=require('zlib');
function png(file){const b=fs.readFileSync(file),w=b.readUInt32BE(16),h=b.readUInt32BE(20),ct=b[25];if(b[24]!==8||(ct!==0&&ct!==2)||b[28])throw Error(file+': need 8-bit grey or RGB, not interlaced');
 const id=[];for(let o=8;o<b.length;){const n=b.readUInt32BE(o);if(b.toString('latin1',o+4,o+8)==='IDAT')id.push(b.subarray(o+8,o+8+n));o+=n+12}
 const r=zlib.inflateSync(Buffer.concat(id)),c=ct?3:1,st=w*c,d=Buffer.alloc(st*h);
 for(let y=0;y<h;y++){const f=r[y*(st+1)];for(let x=0;x<st;x++){const v=r[y*(st+1)+1+x],a=x>=c?d[y*st+x-c]:0,u=y?d[(y-1)*st+x]:0,q=x>=c&&y?d[(y-1)*st+x-c]:0;let p=0;
  if(f===1)p=a;else if(f===2)p=u;else if(f===3)p=(a+u)>>1;else if(f===4){const e=a+u-q,pa=Math.abs(e-a),pb=Math.abs(e-u),pc=Math.abs(e-q);p=pa<=pb&&pa<=pc?a:pb<=pc?u:q}d[y*st+x]=v+p}}return{w,h,c,d}}
const CT=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;CT[n]=c>>>0}
const crc=b=>{let c=~0>>>0;for(const v of b)c=(CT[(c^v)&255]^(c>>>8))>>>0;return~c>>>0};
function encode(w,h,rgb){const chunk=(t,d)=>{const o=Buffer.alloc(d.length+12);o.writeUInt32BE(d.length,0);o.write(t,4,'latin1');d.copy(o,8);o.writeUInt32BE(crc(o.subarray(4,8+d.length)),8+d.length);return o};
 const raw=Buffer.alloc((w*3+1)*h);for(let y=0;y<h;y++){const o=y*(w*3+1);raw[o]=y?2:0;for(let x=0;x<w*3;x++)raw[o+1+x]=rgb[y*w*3+x]-(y?rgb[(y-1)*w*3+x]:0)}
 const hd=Buffer.alloc(13);hd.writeUInt32BE(w,0);hd.writeUInt32BE(h,4);hd[8]=8;hd[9]=2;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',hd),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))])}
const PACK={ta:['floor_plate','floor_grate','floor_check'],tb:['wall_panel','concrete','rail_metal'],tc:['floor_plate_n:0','floor_plate_n:1','floor_grate_n:0'],td:['floor_grate_n:1','wall_panel_n:0','wall_panel_n:1'],te:['noise_detail','noise_detail','noise_detail']};
function textures(dir){const out={},C={};for(const[k,L]of Object.entries(PACK)){const src=L.map(s=>{const[f,c=0]=s.split(':');return[C[f]||(C[f]=png(path.join(dir,f+'.png'))),+c]}),{w,h}=src[0][0],o=Buffer.alloc(w*h*3);
  for(let i=0;i<w*h;i++)src.forEach(([p,c],j)=>{if(p.w!==w||p.h!==h)throw Error('texture sizes differ in '+k);o[i*3+j]=p.d[i*p.c+c]});out[k]=encode(w,h,o)}return out}
const POS=11.7;// positions are 16-bit fractions of this many units
function models(dir){const parts={},V=[],I=[];let nv=0;
 for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.glb')).sort()){const b=fs.readFileSync(path.join(dir,f)),jl=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+jl)),B=20+jl+8,name=f.slice(0,-4),M=parts[name]={};
  const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],[sz,rd,dv]={5126:[4,'readFloatLE',1],5123:[2,'readUInt16LE',a.normalized?65535:1],5125:[4,'readUInt32LE',1],5121:[1,'readUInt8',a.normalized?255:1]}[a.componentType],st=v.byteStride||sz*n,o=B+(v.byteOffset||0)+(a.byteOffset||0);
   return{n:a.count,g:(k,c)=>b[rd](o+k*st+c*sz)/dv}};
  for(const nd of j.nodes){if(nd.mesh==null)continue;if(nd.rotation||nd.scale)throw Error(f+': parts may only be moved, not turned or scaled');const off=I.length,glowAll=/^coil/.test(nd.name)?128:0;
   for(const p of j.meshes[nd.mesh].primitives){const A=p.attributes,P=acc(A.POSITION),N=acc(A.NORMAL),C=acc(A.COLOR_0),X=acc(p.indices),glow=j.materials[p.material].name==='glow'?255:glowAll;
    for(let i=0;i<P.n;i++){const o=Buffer.alloc(16);for(let c=0;c<3;c++){const q=P.g(i,c)/POS;if(Math.abs(q)>1)throw Error(f+' is too big');o.writeInt16LE(Math.round(q*32767),c*2);o.writeInt8(Math.max(-127,Math.min(127,Math.round(N.g(i,c)*127))),8+c);
      const l=Math.max(0,Math.min(1,C.g(i,c)));o[12+c]=Math.round(255*(glow===255?l:l<=.0031308?l*12.92:1.055*Math.pow(l,1/2.4)-.055))}/* the game's colours are screen values, the models' paint is linear; glow colours are screen values already */o[15]=glow;V.push(o)}
    for(let i=0;i<X.n;i++)I.push(X.g(i,0)+nv);nv+=P.n}
   M[nd.name===name?'':nd.name]=[off,I.length-off,...(nd.translation||[0,0,0]).map(v=>+v.toFixed(4))]}}
 if(nv>65535)throw Error('too many model vertices for one buffer: '+nv);
 const head=Buffer.from(JSON.stringify({pos:POS,nv,ni:I.length,parts})),hp=Buffer.alloc(Math.ceil((head.length+4)/4)*4,32);hp.writeUInt32LE(hp.length-4,0);head.copy(hp,4);
 return Buffer.concat([hp,...V,Buffer.from(new Uint16Array(I).buffer)])}
module.exports=root=>{const A=path.join(root,'assets'),L=[['models',models(path.join(A,'models'))],...Object.entries(textures(path.join(A,'tex'))).map(([k,v])=>['tex/'+k,v])];
 for(const d of['sfx','music'])for(const f of fs.readdirSync(path.join(A,d)).filter(f=>f.endsWith('.ogg')).sort())L.push([d+'/'+f.slice(0,-4),fs.readFileSync(path.join(A,d,f))]);
 return L.map(([n,b])=>`<script type="text/plain" data-a="${n}">${b.toString('base64')}</script>`).join('\n')};
