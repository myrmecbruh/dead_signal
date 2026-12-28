const $=id=>document.getElementById(id);
const cv=$('gl'),gl=cv.getContext('webgl',{antialias:false});
if(!gl){$('title').querySelector('p').textContent='This game needs WebGL, which this browser has turned off.';}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],scl=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
const rnd=(a,b)=>a+Math.random()*(b-a),Z3=[0,0,0];
function persp(fov,a,n,f){const t=1/Math.tan(fov/2);return[t/a,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]}
function look(e,c,u){const z=norm(sub(e,c)),x=norm(cross(u,z)),y=cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]}
function mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}

/* uA: 0 one box (colour from C and E), 1 the static batch (colour per point), 2 a model (colour per point; ae.x marks glowing faces, E their brightness).
   vm is the surface: 0 flat, 1 plate, 2 grate, 3 checker, 4 wall, 5 concrete, 6 rail metal. Texture position comes from the world position, one tile per floor cell. */
const PREC=`#ifdef GL_FRAGMENT_PRECISION_HIGH
#define PH highp
#else
#define PH mediump
#endif
precision PH float;
`;
const VS=PREC+`attribute vec3 p;attribute vec3 n;attribute vec3 ac,ae;attribute float am;uniform mat4 M,VP;uniform vec3 C,E;uniform float uA,uMat;varying vec3 vn,vc,ve;varying PH vec3 vw;varying float vm;void main(){vec4 w=M*vec4(p,1.);vw=w.xyz;vn=mat3(M)*n;if(uA>1.5){vc=ac*C*(1.-.6*ae.x);ve=(uMat>8.?vec3(1.):ac)*E*ae.x;vm=0.;}else{vc=mix(C,ac,uA);ve=mix(E,ae,uA);vm=mix(uMat,am,uA);}gl_Position=VP*w;}`;
const FS=PREC+`varying vec3 vn,vc,ve;varying PH vec3 vw;varying float vm;uniform sampler2D ta,tb,tc,td,te;uniform float uTx;uniform vec3 eye,fogC;uniform float fogD,A,t,amb,NL;uniform vec4 PL[8];uniform vec3 PC[8];
void main(){vec3 N=normalize(vn),g=abs(N);bool top=g.y>.6;float k=floor(vm+.5)*uTx,al=1.;if(!top&&k>.5&&k<3.5)k=5.;
float hu=g.x>g.z?vw.z:vw.x;vec2 q=top?(k<3.5||k>4.5&&k<5.5?vw.xz/5.33333+.5:vw.xz):k<4.5?vec2(hu*.75,-vw.y):k<5.5?vec2(hu,-vw.y)*.28:vec2(hu,-vw.y);
vec3 a=texture2D(ta,q).rgb,b=texture2D(tb,q).rgb,c1=texture2D(tc,q).rgb,c2=texture2D(td,q).rgb;float gr=texture2D(te,q*.23).r;
if(k>.5){al=k<1.5?a.r:k<2.5?a.g:k<3.5?a.b:k<4.5?b.r:k<5.5?b.g:b.b;al*=1.8*(.45+gr);vec2 nn=k<1.5?c1.rg:k<2.5?vec2(c1.b,c2.r):k>3.5&&k<4.5?c2.gb:vec2(.5);nn=(nn-.5)*1.6;N=normalize(N+(top?vec3(nn.x,0.,-nn.y):g.x>g.z?vec3(0.,nn.y,nn.x):vec3(nn.x,nn.y,0.)));}
float d=max(dot(N,normalize(vec3(.4,1.,.25))),0.);float r=max(dot(N,normalize(vec3(-.6,.2,-.5))),0.);
vec3 lit=vec3(amb)+vec3(.5,.56,.6)*d*.42+vec3(.16,.1,.28)*r*.4;
for(int i=0;i<8;i++){if(float(i)>=NL)break;vec3 lv=PL[i].xyz-vw;float dd=length(lv);float a=clamp(1.-dd/PL[i].w,0.,1.);lit+=PC[i]*a*a*(.3+.7*max(dot(N,lv/max(dd,.001)),0.));}
vec3 col=vc*al*lit+ve;float f=1.-exp(-pow(length(vw-eye)*fogD,1.6));col=mix(col,fogC,clamp(f,0.,1.));
float h=fract(sin(dot(floor(gl_FragCoord.xy)+t,vec2(12.98,78.23)))*43758.5);col+=(h-.5)*.035;col=floor(col*24.+.5)/24.;gl_FragColor=vec4(col,A);}`;
/* camera-facing point sprites: K 0 fuzzy static fleck, 1 glowing eye (additive), 2 dark smudge, 3 scanline spotlight (additive) */
const PVS=`attribute vec3 p;attribute vec3 c;attribute float s;uniform mat4 VP;uniform vec3 eye;uniform float fogD,uS,uMax;varying vec3 vc;varying float vf;void main(){vec4 w=VP*vec4(p,1.);gl_Position=w;gl_PointSize=clamp(s*uS/w.w,1.,uMax);vc=c;vf=clamp(1.-exp(-pow(length(p-eye)*fogD,1.6)),0.,1.);}`;
const PFS=`precision mediump float;varying vec3 vc;varying float vf;uniform vec3 fogC;uniform float t,K;float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}
void main(){vec2 u=gl_PointCoord*2.-1.;float sl=.7+.3*step(.5,fract(gl_FragCoord.y*.5)),n=h(floor(gl_FragCoord.xy)+t);
if(K<.5){float a=(1.-smoothstep(.3,1.,max(abs(u.x),abs(u.y))))*(.4+.6*n);if(a<.03)discard;vec3 col=mix(vc*(.75+.5*n)*sl,fogC,vf);gl_FragColor=vec4(floor(col*24.+.5)/24.,a);}
else if(K<1.5){vec2 e=vec2(.75,1.2);float g=(1.-smoothstep(.12,.5,length(u*e))),r=(1.-smoothstep(.12,.5,length((u+vec2(.14,0.))*e))),b=(1.-smoothstep(.12,.5,length((u-vec2(.14,0.))*e))),hl=(1.-smoothstep(.2,1.,length(u*e)));
 gl_FragColor=vec4((vc*vec3(r,g,b)*1.5+vc*hl*.45)*sl*(.8+.4*n)*(1.-vf),1.);}
else if(K<2.5){float a=(1.-smoothstep(.25,1.,length(u)))*.8;if(a<.03)discard;gl_FragColor=vec4(fogC*vf,a);}
else{float a=(1.-smoothstep(.0,1.,length(u*vec2(1.,.7))));float sc=step(.5,fract(gl_FragCoord.y*.5));gl_FragColor=vec4(vc*a*(.25+.75*sc)*(.7+.3*n)*(1.-vf),1.);}}`;
let pp,PU={},pA={},PB,PMAX=64,PVP=null,PFD=.026;
let pr,U={},aP,aN,aC,aE,aM,pb,nb,ib,lb,bb;const CP=[],CN=[];let REC=null,BM=0,MAT=0,LMAT=0;/* MAT: surface of the boxes drawn next */
if(gl){
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
 pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){document.getElementById('title').querySelector('p').textContent='Shader error: '+gl.getProgramInfoLog(pr)}gl.useProgram(pr);
 ['M','VP','C','E','eye','fogC','fogD','A','t','amb','NL','PL','PC','uA','uMat','uTx'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
 aP=gl.getAttribLocation(pr,'p');aN=gl.getAttribLocation(pr,'n');aC=gl.getAttribLocation(pr,'ac');aE=gl.getAttribLocation(pr,'ae');aM=gl.getAttribLocation(pr,'am');['ta','tb','tc','td','te'].forEach((k,i)=>gl.uniform1i(gl.getUniformLocation(pr,k),i));
 bb={p:gl.createBuffer(),n:gl.createBuffer(),c:gl.createBuffer(),e:gl.createBuffer(),m:gl.createBuffer()};
 const P=[],N=[],I=[];
 [[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]].forEach(n=>{const u=n[1]?[1,0,0]:[0,1,0],v=cross(n,u),b=P.length/3;
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,c])=>{for(let k=0;k<3;k++){P.push(.5*(n[k]+a*u[k]+c*v[k]));N.push(n[k])}});I.push(b,b+1,b+2,b,b+2,b+3)});
 pb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(P),gl.STATIC_DRAW);
 nb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,nb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(N),gl.STATIC_DRAW);
 ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);
 lb=gl.createBuffer();
 pp=gl.createProgram();gl.attachShader(pp,sh(gl.VERTEX_SHADER,PVS));gl.attachShader(pp,sh(gl.FRAGMENT_SHADER,PFS));gl.linkProgram(pp);
 ['VP','eye','fogD','uS','uMax','fogC','t','K'].forEach(k=>PU[k]=gl.getUniformLocation(pp,k));['p','c','s'].forEach(k=>pA[k]=gl.getAttribLocation(pp,k));PB=gl.createBuffer();
 {const r=gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE);if(r&&r[1]>1)PMAX=r[1]}gl.useProgram(pr);
 {const I2=[0,1,2,0,2,3];for(let f=0;f<6;f++)for(const j of I2){const v=f*4+j;CP.push(P[v*3],P[v*3+1],P[v*3+2]);CN.push(N[v*3],N[v*3+1],N[v*3+2])}}
}
function bindCube(){gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.vertexAttribPointer(aP,3,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(aP);
 gl.bindBuffer(gl.ARRAY_BUFFER,nb);gl.vertexAttribPointer(aN,3,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(aN);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib)}
const MM=new Float32Array(16);
let CULL=0,CX=0,CZ=0,DC=0,YOFF=0;/* YOFF: deck height added to every box drawn (decks in the Wyatt fork) */
function sb(x,y,z,sx,sy,sz,ry,c,e,a){if(BM===2)return;box(x,y,z,sx,sy,sz,ry,c,e,a)}
function db(x,y,z,sx,sy,sz,ry,c,e,a){if(BM===1)return;box(x,y,z,sx,sy,sz,ry,c,e,a)}
function box(x,y,z,sx,sy,sz,ry,c,e,a){y+=YOFF;if(REC){const co=Math.cos(ry),si=Math.sin(ry),ee=e||Z3;for(let v=0;v<36;v++){const px=CP[v*3]*sx,py=CP[v*3+1]*sy,pz=CP[v*3+2]*sz,nx=CN[v*3],ny=CN[v*3+1],nz=CN[v*3+2];
  REC.p.push(co*px+si*pz+x,py+y,-si*px+co*pz+z);REC.n.push(co*nx+si*nz,ny,-si*nx+co*nz);REC.c.push(c[0],c[1],c[2]);REC.e.push(ee[0],ee[1],ee[2]);REC.m.push(MAT)}return}if(CULL&&(x-CX)*(x-CX)+(z-CZ)*(z-CZ)>CULL)return;const co=Math.cos(ry),si=Math.sin(ry);
 MM[0]=co*sx;MM[1]=0;MM[2]=-si*sx;MM[3]=0;MM[4]=0;MM[5]=sy;MM[6]=0;MM[7]=0;MM[8]=si*sz;MM[9]=0;MM[10]=co*sz;MM[11]=0;MM[12]=x;MM[13]=y;MM[14]=z;MM[15]=1;
 if(MAT!==LMAT)gl.uniform1f(U.uMat,LMAT=MAT);gl.uniformMatrix4fv(U.M,false,MM);gl.uniform3fv(U.C,c);gl.uniform3fv(U.E,e||Z3);DC++;gl.uniform1f(U.A,a==null?1:a);gl.drawElements(gl.TRIANGLES,36,gl.UNSIGNED_SHORT,0)}

