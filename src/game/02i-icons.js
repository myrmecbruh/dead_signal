/* item symbols (owner picks, v67): a tiny glyph language on a 24 grid. "M.." stroked path, "F M.." filled path, "c x y r" circle, "d x y r" filled dot. ico(key,colour) returns inline SVG; build items are keyed i_<name> */
const ICONS={"blade":"M5 19 L16 8|M14 5 L19 10 L17 12 L12 7 Z|M4 20 L6 18",
"pistol":"M3 8 h16 v4 h-9 l-1 6 h-4 l1 -6 h-3 z|M19 9 h2",
"scatter":"M2 10 h15 v4 h-8 l-2 5 h-3 l2 -5 h-4 z|M17 11 h3 M17 13 h3",
"rifle":"M2 10 h17 v3 h-6 l-1 4 h-3 l1 -4 h-8 z|M19 11 h3|M6 13 v3",
"lance":"M2 12 h20|c 7 12 2.2|c 13 12 2.2|c 19 12 2.2",
"overclock":"M4 17 A9 9 0 1 1 20 17|M12 16 L18 8|d 12 16 1.6",
"hot":"M12 2 v6 M12 16 v6 M2 12 h6 M16 12 h6 M5 5 l4 4 M19 19 l-4 -4 M19 5 l-4 4 M5 19 l4 -4",
"thick":"M12 3 l8 3 v6 c0 5 -4 8 -8 9 c-4 -1 -8 -4 -8 -9 v-6 z|M12 8 v8 M8 12 h8",
"antenna":"c 12 12 9|c 12 12 5|d 12 12 1.6|d 18 7 1.4|M12 12 L18 7",
"feedback":"d 4 17 2.2|d 20 7 2.2|M6 15 l4 -1 l-1 -4 l5 1 l-1 -3 l5 -1",
"stride":"M8 3 c3 0 3 7 0 8 c-3 0 -3 -8 0 -8 z|d 8 14 1.6|M16 9 c3 0 3 7 0 8 c-3 0 -3 -8 0 -8 z|d 16 20 1.6",
"deadair":"M3 14 c2 -4 6 -4 8 0 s6 4 8 0|M12 9 a3 3 0 1 1 3 3|M4 19 h16 M7 5 h10",
"repeater":"M4 9 h9 l3 1.5 l-3 1.5 h-9 z|M4 14 h9 l3 1.5 l-3 1.5 h-9 z|M18 10.5 h3 M18 15.5 h3",
"pilot":"M3 19 h18|M6 19 a6 3 0 0 0 12 0|M12 5 c3 3 3 7 0 10 c-3 -3 -3 -7 0 -10 z",
"harvest":"M12 3 c4 6 6 9 6 12 a6 6 0 0 1 -12 0 c0 -3 2 -6 6 -12 z|M12 12 v6 M9 15 h6",
"plain":"M4 4 h16 v16 h-16 z",
"sentry":"M12 22 V11|M8 22 h8|M7 8 a5 5 0 0 1 10 0 z|M12 8 l6 -5",
"mend":"M9 3 h6 v6 h6 v6 h-6 v6 h-6 v-6 h-6 v-6 h6 z",
"amp":"M4 20 h16|M12 17 V4|M6 10 l6 -6 l6 6",
"pulse":"M14 2 L5 13 h6 l-2 9 L19 10 h-6 z",
"snare":"M4 15 c0 -6 4 -9 8 -9 s7 3 7 7 s-3 5 -5 5 s-4 -2 -4 -4 s1 -2 2 -2|M2 19 h20",
"beam":"M5 9 h6 v6 h-6 z|M11 10 L21 5 M11 14 L21 19|M8 15 v6 M5 21 h6",
"vend":"c 12 12 8|M14.5 9 c-1 -1.5 -5 -1.5 -5 .5 c0 2.5 5 1.5 5 4 c0 2 -4 2 -5 .5|M12 5.5 v2 M12 16.5 v2",
"cache":"M3 7 h18 v13 h-18 z|M3 7 l3 -4 h12 l3 4|M10 11 h4",
"cover":"M3 9 h18 v5 h-18 z|M6 14 l-2 7 M18 14 l2 7 M8 9 l3 5 M13 9 l3 5",
"bridge":"M10 2 v20 M14 2 v20|M10 6 h4 M10 10 h4 M10 14 h4 M10 18 h4|M6 2 v20 M18 2 v20",
"rack":"M3 13 h11 v3 h-5 l-1 4 h-3 l1 -4 h-3 z|M18 4 v8 M14 8 h8",
"spike":"M2 20 L5 8 L8 20 L11 5 L14 20 L17 8 L20 20|M1 20 h22",
"pad":"M3 20 h18 v-3 h-18 z|M7 13 l5 -4 l5 4|M7 8 l5 -4 l5 4",
"van":"M2 8 h13 l4 4 h3 v5 h-20 z|c 7 18 2|c 17 18 2|M15 8 v4 h4",
"organ":"M4 21 V11 M8 21 V7 M12 21 V3 M16 21 V7 M20 21 V11|M2 21 h20",
"stair":"M3 21 h4 v-5 h4 v-5 h4 v-5 h4 v-4|M3 21 h18",
"tower":"M12 2 v20|M9 22 h6|M12 7 L22 4|M12 7 L22 10",
"i_turret":"M12 13 L6 22 M12 13 L18 22 M12 13 v9|M6 9 h12 v4 h-12 z|M18 10 h4",
"i_spikes":"M3 15 L7 9 L10 15 M14 15 L17 9 L21 15|M3 15 h18|M5 19 h14",
"i_snare":"M4 12 c0 -4 3 -6 6 -6 c3 0 4 3 4 5 s-2 3 -3 3 s-2 -1 -2 -2|M14 12 c2 0 6 0 8 0",
"i_mine":"M4 18 a8 5 0 0 1 16 0 z|M3 18 h18|M12 13 v-4 c0 -3 3 -3 4 -5|d 17 3 1"};
ICONS.core=ICONS.plain;
function ico(k,col,cls){const s=ICONS[k];if(!s)return"";const b=s.split("|").map(t=>{t=t.trim();if(t[0]==="c"){const[,x,y,r]=t.split(" ");return`<circle cx="${x}" cy="${y}" r="${r}"/>`}if(t[0]==="d"){const[,x,y,r]=t.split(" ");return`<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`}if(t[0]==="F")return`<path d="${t.slice(2)}" fill="currentColor" stroke="none"/>`;return`<path d="${t}"/>`}).join("");
 return `<svg class="${cls||"ico"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"${col?` style="color:${col}"`:""} aria-hidden="true">${b}</svg>`}
/* the colour a symbol is drawn in: plates and builds use their accent, weapons their colour, rare parts gold, other rig parts bone */
const c255=a=>'rgb('+a.map(v=>Math.round(Math.min(1,v)*255)).join(',')+')';
function icoCol(k){if(k.startsWith('i_'))return c255(ITEMS[k.slice(2)].ac);if(TILES[k])return c255(TILES[k].ac);if(WEAP[k])return c255(WEAP[k].col.map(v=>Math.min(1,v*1.25+.1)));if(PERKS[k]&&PERKS[k].rare)return '#f2d24b';return '#e8e2d6'}
const icoK=k=>ico(k,icoCol(k));
