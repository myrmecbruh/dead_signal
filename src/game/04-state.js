/* ---------- state ---------- */
/* PACE scales how fast difficulty ramps with time (enemy health, spawn rate, breaches, burrowers, speed). Lower = longer runs. Tuned with tools/sim-bot.js. */
const PACE=.255,TT=()=>S.time*PACE;
/* Scaling rule: player upgrades add (linear), enemies grow exponentially, so no build stays safe forever.
   EHP: static health ×2 every 90 units of TT (~6 min at PACE .255). EDM: bite and shot damage ×2 every 120 units (~8 min). */
const EHP=()=>Math.pow(2,TT()/90),EDM=()=>Math.pow(2,TT()/120);
let S=null,K={},mdown=false,locked=false,wasLocked=false;
function reset(ch){const C=CHARS[ch];S={char:ch,coins:0,cans:[],crit:0,critX:2,revives:0,xpMul:1,turMul:1,meleeMul:1,reach:1,leech:0,slam:0,disc:0,rankB:C.rankB||0,minRank:0,arc:0,corT:7,toastT:0,near:null,ampM:1.6,nEdges:4,rk:0,ax:0,
 tiles:new Map([['0,0',{t:'core',L:{g:Array(9).fill(0),wl:[],pc:4,cn:[],en:[[1,0,-1],[5,1,0],[7,0,1],[3,-1,0]]},born:-9,cd:0,aim:0}]]),breaches:[],brT:22,lt:[],cracks:[],hist:[],floor:1,below:[],items:[],stairOK:0,won:0,dmgBy:{},lastHit:null,picks:[],scrapIn:0,scrapOut:0,nThrown:0,revUsed:0,bossKills:0,fpsMin:999,qMax:0,dust:[],dn:[],fields:[],shotN:0,still:0,pl:{x:0,y:0,z:0,vx:0,vz:0,vy:0,hp:C.hp,max:C.hp,ground:true},
 yaw:0,pitch:0,en:[],shots:[],lines:[],fx:[],time:0,kills:0,lvl:1,xp:0,need:5,spawnT:1.5,mode:'play',prev:'play',
 weapons:C.w.slice(),swing:0,rails:[],wi:C.w.length-1,cool:0,fired:false,dmgMul:1,rateMul:1,speedMul:1,hurtT:0,shake:0,recoil:0,flash:0,bob:0,amp:false,mend:false,placing:null,sel:null,orbs:[],walls:[],wmask:0,static:0,mouse:null,ov:null,magnet:1,dashCd:0,inv:0,nextBoss:180,bossN:0,boss:null,warnT:0,gren:2,grenT:30,nades:[]}}
const key=(x,z,L)=>L?x+','+z+','+L:x+','+z;
