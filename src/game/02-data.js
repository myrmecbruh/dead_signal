/* ---------- content ---------- */
const T=16,FOG=[.03,.04,.05];const COARSE=typeof window!=='undefined'&&('ontouchstart' in window);let PIX=2;try{PIX=+localStorage.getItem('dc_pix')||PIX}catch(e){}
const LPB=new Float32Array(32),LCB=new Float32Array(24);
/* Plate colours by role: Ground neutral · Loot gold · Turret orange · Support green · Control purple/magenta · Mobility blue.
   Threat red is reserved for danger and teal for the interface, shards and the player, so no plate uses them. */
const TILES={
 core:{name:'Origin',col:[.78,.75,.7],ac:[.62,.58,.52]},
 plain:{name:'Bare Plate',tag:'Ground',desc:'Plain floor. More room to run and dodge.',col:[.6,.6,.64],ac:[.45,.45,.5]},
 sentry:{name:'Relay Mast',tag:'Turret · auto-fire',desc:'A mast that fires at static within range.',col:[.68,.46,.3],ac:[1,.55,.12]},
 mend:{name:'Warm Tone',tag:'Support · healing',desc:'Restores signal while you stand on it.',col:[.42,.64,.45],ac:[.28,.95,.45]},
 amp:{name:'Gain Plate',tag:'Support · damage',desc:'+60% damage while you stand on it.',col:[.56,.64,.36],ac:[.75,1,.22]},
 pulse:{name:'Shock Plate',tag:'Control · shockwave',desc:'Every 3s, blasts all static hovering near it.',col:[.62,.46,.68],ac:[.92,.48,1]},
 snare:{name:'Hum Field',tag:'Control · slow',desc:'Static crossing it moves at half speed.',col:[.52,.42,.68],ac:[.66,.36,1]},
 beam:{name:'Arc Lamp',tag:'Turret · beam',desc:'Locks a burning beam onto the nearest static.',col:[.68,.4,.3],ac:[1,.36,.14]},
 vend:{name:'Swap Booth',tag:'Loot · shop',desc:'Spend scrap on weapons and rig parts. Opens when you walk up to it.',col:[.64,.56,.3],ac:[1,.82,.2]},
 cache:{name:'Dead Drop',tag:'Loot · crate',desc:'A sealed crate of scrap, shards and a patch. Walk into it.',col:[.6,.5,.28],ac:[.92,.64,.12]},
 cover:{name:'Barricade Yard',tag:'Ground · cover',desc:'Low barricades to fight from behind.',col:[.56,.56,.6],ac:[.68,.68,.74]},
 bridge:{name:'Gantry',tag:'Mobility · narrow',desc:'A narrow catwalk: a chokepoint for both sides. R rotates it.',col:[.5,.55,.68],ac:[.58,.74,1]},
 rack:{name:'Weapon Rack',tag:'Loot · weapon · risky',desc:'Grab a new weapon from the rack, but its edges draw bigger breaches.',col:[.64,.6,.4],ac:[1,.93,.5]},
 spike:{name:'Spike Bed',tag:'Control · hazard',desc:'Spikes punch up every few seconds. Shreds crawlers, and stings you too.',col:[.62,.42,.55],ac:[1,.3,.72]},
 pad:{name:'Jump Pad',tag:'Mobility · launch',desc:'Step on the pad to launch high over walls and crowds.',col:[.42,.5,.68],ac:[.3,.58,1]},
 van:{name:'Wrecked Van',tag:'Ground · landmark · rare · shelter',desc:'An overturned outside-broadcast van. Nothing climbs this plate\'s edges.',col:[.6,.6,.56],ac:[.92,.9,.82]},
 organ:{name:'Signal Organ',tag:'Support · landmark · rare',desc:'Pipes that play a chord every 6s, wounding all nearby static and mending you.',col:[.5,.64,.56],ac:[.55,1,.8]},
 stair:{name:'Stairwell',tag:'Exit · free after each boss',desc:'Stairs straight up to a new plate directly above. From then on you build on the new deck. Lower decks stay live, and static can follow you up.',col:[.72,.74,.8],ac:[.95,.97,1]},
 tower:{name:'Relay Spire',tag:'Turret · landmark · rare',desc:'A huge transmitter whose beam hits hard. +20 max signal.',col:[.72,.62,.52],ac:[1,.76,.5]}};
/* Wyatt fork: floors. You start deep (B5) and climb toward the surface; each floor has its own static mix, and the higher you go the clearer the signal. */
const FLOORS=[null,
 {code:'B5',n:'Dead air',mix:{mite:.72,husk:.2,spit:.08},tip:'The deepest floor. Beat a boss to be offered a Stairwell up.'},
 {code:'B4',n:'Snow',mix:{mite:.45,spit:.25,split:.2,husk:.1},tip:'Floaters and Splitters thicken the snow.'},
 {code:'B3',n:'Rolling picture',mix:{mite:.35,split:.2,warden:.15,husk:.15,spit:.15},tip:'Wardens hold the line here. Flank them.'},
 {code:'B2',n:'Ghosting',mix:{mite:.25,warden:.25,husk:.25,spit:.15,split:.1},tip:'Heavy static, but the picture is almost clear.'},
 {code:'B1',n:'Fine tuning',mix:{mite:.25,husk:.2,warden:.2,spit:.2,split:.15},tip:'One more Stairwell and you reach the surface.'}];
/* Wyatt fork: things you can build on your plates with scrap (B / BUILD). */
const ITEMS={turret:{name:'Sentry Gun',cost:20,desc:'Shoots static within 16.',ac:[1,.6,.2]},spikes:{name:'Spike Trap',cost:12,desc:'Stabs static on its cell every 1.5 s. Safe for you.',ac:[1,.3,.72]},
 snare:{name:'Hum Snare',cost:10,desc:'Static on its cell moves at half speed.',ac:[.66,.36,1]},mine:{name:'Tube Mine',cost:8,desc:'Blows up when static steps on it. One use.',ac:[1,1,1]}},ITEM_MAX=6;
const POOL=['plain','sentry','mend','amp','snare','pulse','beam','vend','cache','cover','rack','spike','pad'],RANKED=['sentry','mend','amp','snare','pulse','beam','vend','cache'];
const CHARS={
 lineman:{name:'Lineman',tag:'Gunfighter',desc:'Starts with the Breaker and Tuner. Grows into faster, critical shots and a spare life.',hp:100,w:['blade','pistol'],sk:{3:['+15% fire rate',()=>S.rateMul+=.15],5:['Spare life: revive once at half signal',()=>S.revives++],7:['10% chance to crit for double damage',()=>S.crit+=.1],10:['Crits now deal triple damage',()=>S.critX=3]}},
 tinker:{name:'Tinker',tag:'Engineer',desc:'Better-ranked plates and cheaper booths. Grows into stronger turrets and faster tuning.',hp:90,w:['blade','pistol'],rankB:.12,sk:{3:['Booth prices −25%',()=>S.disc+=.25],5:['Shards worth +25%',()=>S.xpMul+=.25],7:['Turret plates +40% damage',()=>S.turMul+=.4],10:['Every plate offered is at least +1',()=>S.minRank=1]}},
 bruiser:{name:'Bruiser',tag:'Brawler',desc:'Breaker only, but 140 signal. Grows into a harder swing, a dash slam and healing hits.',hp:140,w:['blade'],sk:{3:['Breaker +30% damage',()=>S.meleeMul+=.3],5:['Dash slams nearby static',()=>S.slam=1],7:['Each Breaker hit restores 2 signal',()=>S.leech+=2],10:['Breaker reach +40%',()=>S.reach=1.4]}}};
const WEAP={
 blade:{name:'Breaker',melee:1,dmg:44,rate:.42,range:3.3,col:[.4,.95,1]},
 pistol:{name:'Tuner',dmg:24,rate:.26,pel:1,spr:.004,auto:false,col:[1,.9,.8]},
 scatter:{name:'Scatterband',dmg:12,rate:.72,pel:9,spr:.075,auto:false,col:[1,.5,.6]},
 rifle:{name:'Carrier',dmg:13,rate:.085,pel:1,spr:.016,auto:true,col:[.5,1,1]},
 lance:{name:'Coil Lance',charge:1,dmg:130,rate:.8,pel:1,spr:0,col:[.75,.55,1]}};
const EN={
 mite:{hp:28,sp:7.5,r:.6,dmg:8,xp:1,col:[.92,.92,.96]},
 husk:{hp:120,sp:3.4,r:1.15,dmg:20,xp:3,col:[.62,.58,.7]},
 spit:{hp:46,sp:4.2,r:.8,dmg:10,xp:2,col:[1,.32,.42],range:17,fly:1},
 warden:{hp:150,sp:4.5,r:.95,dmg:16,xp:4,col:[.5,.62,.68]},
 split:{hp:70,sp:5,r:.9,dmg:12,xp:2,col:[.82,.95,.55]},
 mole:{hp:60,sp:5.5,r:.8,dmg:14,xp:2,col:[.62,.52,.42]},
 anchor:{hp:3000,sp:2.2,r:2.2,dmg:28,xp:25,col:[.52,.46,.4]},
 boss:{hp:2200,sp:2.6,r:2.6,dmg:30,xp:25,col:[.9,.88,.84],fly:1}};
const PERKS={
 pistol:{name:'Tuner',tag:'New weapon',desc:'Precise ranged sidearm. Reaches what climbs and flies.',ok:()=>!S.weapons.includes('pistol'),go:()=>{S.weapons.push('pistol');S.wi=S.weapons.length-1}},
 scatter:{name:'Scatterband',tag:'New weapon',desc:'Nine-pellet close-range blast.',ok:()=>!S.weapons.includes('scatter'),go:()=>{S.weapons.push('scatter');S.wi=S.weapons.length-1}},
 lance:{name:'Coil Lance',tag:'New weapon',desc:'Charges itself, lighting its coils one by one; fires a beam through every static in line. Click to fire early.',ok:()=>!S.weapons.includes('lance'),go:()=>{S.weapons.push('lance');S.wi=S.weapons.length-1}},
 rifle:{name:'Carrier',tag:'New weapon',desc:'Hold to fire a steady stream.',ok:()=>!S.weapons.includes('rifle'),go:()=>{S.weapons.push('rifle');S.wi=S.weapons.length-1}},
 overclock:{name:'Overclock',tag:'Rig',desc:'+15% fire rate on every weapon.',ok:()=>1,go:()=>S.rateMul+=.15},
 hot:{name:'Hot Signal',tag:'Rig',desc:'+15% damage, mast shots included.',ok:()=>1,go:()=>S.dmgMul+=.15},
 thick:{name:'Shielded Cable',tag:'Rig',desc:'+25 max signal and restore 50.',ok:()=>1,go:()=>{S.pl.max+=25;S.pl.hp=Math.min(S.pl.max,S.pl.hp+50)}},
 antenna:{name:'Long Antenna',tag:'Rig',desc:'+60% pickup range for signal shards.',ok:()=>1,go:()=>S.magnet+=.6},
 feedback:{name:'Feedback Loop',tag:'Rig',desc:'25% of your hits arc to a nearby static for half damage.',ok:()=>S.arc<.75,go:()=>S.arc+=.25},
 deadair:{name:'Dead Air',tag:'Rare',rare:1,desc:'Your dash leaves a field that slows static to a crawl.',ok:()=>!S.deadair,go:()=>S.deadair=1},
 repeater:{name:'Repeater',tag:'Rare',rare:1,desc:'Every 5th gun shot fires twice.',ok:()=>!S.repeater,go:()=>S.repeater=1},
 pilot:{name:'Pilot Light',tag:'Rare',rare:1,desc:'Stand still for a second: +25% damage until you move.',ok:()=>!S.pilot,go:()=>S.pilot=1},
 harvest:{name:'Harvest',tag:'Rare',rare:1,desc:'Every kill restores 1 signal.',ok:()=>!S.harvest,go:()=>S.harvest=1},
 stride:{name:'Long Stride',tag:'Rig',desc:'+12% move speed.',ok:()=>1,go:()=>S.speedMul+=.12}};

