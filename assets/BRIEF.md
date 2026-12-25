# Dead Signal (Wyatt fork) asset brief

For the agent with Blender, Photoshop and Reaper. Make the files below, put them under `assets/` on the `wyatt` branch of `myrmecbruh/dead_signal`, and push. Don't edit `src/` or `index.html`; the cloud session wires the assets into the game, tests them and publishes.

## Direction: upgrade, don't reimagine

- The game is a late-night analog-broadcast horror. You hold a dying TV channel together, one floor plate at a time, over a void of violet static. The current look is flat-shaded boxes under a CRT filter, rendered at low resolution with chunky pixels.
- Keep the shapes, colours and layout players know. Add surface detail, wear, material and weight.
- **Enemies stay degraded TV static.** Don't model or texture them. That look is deliberate, and it is also the game's performance lever.
- Palette:
  - void `#0b0812`;
  - bone `#e8e2d6`;
  - signal red `#ff3d6e`;
  - teal `#5ce1e6`.
- Each plate has its own accent colour (list below). Textures should be mostly neutral greys, because the game tints them per plate.
- Everything is seen at about 480–540 pixel rows with a scanline filter. Fine detail under about 4 px disappears, so prefer bold, readable wear.
- Size budget: about 6 MB for all assets together. The game ships as one HTML file with everything embedded.

## 1. Textures (Photoshop): `assets/tex/`

Make tileable, square PNGs at 256×256, 8-bit greyscale, with an average around mid-grey (about 50–60%). The game multiplies them over each plate's colour, so keep contrast moderate (roughly 25–80% range). Seams must tile in both directions.

| File | Used on | Notes |
|---|---|---|
| `floor_plate.png` | every floor cell (5.33 units square) | Worn steel deck plate: tread pattern, scuffs, a few rivets at the edges. One tile = one cell. |
| `floor_grate.png` | Relay Mast, Arc Lamp floors | Bar grating with dark gaps. |
| `floor_check.png` | Swap Booth, Dead Drop floors | Checker of worn rubber matting. |
| `wall_panel.png` | walls (3 units high) | Riveted panel seams and paint chipping, darker toward the bottom. |
| `concrete.png` | plate undersides, wrecked van floor | Pitted concrete with stains. |
| `rail_metal.png` | railings | Brushed metal with a few rust flecks. |
| `noise_detail.png` | general-purpose grime overlay | Soft blotchy grime, very low contrast, for breaking up repetition. |

Optional: a matching `*_n.png` normal map (tangent space, OpenGL green-up) for `floor_plate`, `wall_panel` and `floor_grate`.

## 2. Models (Blender): `assets/models/`

Export as `.glb` (glTF binary): Y-up, 1 unit = 1 metre, applied transforms, origin at the grip or base noted below. Use vertex colours or a single small texture (at most 128×128). Keep each model **at most 1,500 triangles**, low-poly with chunky bevels; it will be drawn pixelated.

**First-person weapons.** Origin at the grip, barrel or blade pointing −Z, about 0.6–0.9 units long.

| File | Weapon | Look |
|---|---|---|
| `w_breaker.glb` | Breaker (melee bar) | Heavy pry bar or breaker handle with taped grip. Bone and steel. |
| `w_tuner.glb` | Tuner (sidearm) | Compact pistol built from an old radio tuner, with a dial on the side. Teal accent `#5ce1e6`. |
| `w_scatter.glb` | Scatterband (shotgun) | Short pump gun with antenna rods bundled as barrels. Orange accent `#ff9e40`. |
| `w_carrier.glb` | Carrier (automatic) | Long rifle with a cable-fed drum. Red accent `#ff5a4d`. |
| `w_lance.glb` | Coil Lance (charge beam) | Rifle with **4 separate copper coil rings** along the barrel; name them `coil1`–`coil4` (the game lights them one by one). Pale blue accent `#8cd9ff`. |

**Plate centrepieces.** Origin at base centre, standing on Y=0.

| File | Plate | Size | Look |
|---|---|---|---|
| `p_mast.glb` | Relay Mast (turret) | about 2.2 tall | Mast with a small dish that turns. The turning part is named `head`. Orange `#ff8c1f`. |
| `p_lamp.glb` | Arc Lamp (beam turret) | about 1.6 tall | Stage spotlight on a post. The lamp head is named `head`. Red-orange `#ff5c24`. |
| `p_booth.glb` | Swap Booth (shop) | 1.5 × 0.8 × 2.2 | Vending or phone booth with a screen and coin slot. Gold `#ffd133`. |
| `p_crate.glb` | Dead Drop | 1.7 cube, 1.2 tall | Sealed equipment crate. Separate `lid` part (it opens). Amber `#eba31f`. |
| `p_rack.glb` | Weapon Rack | 2 × 0.4 × 2 | Wall rack with empty hooks. Pale gold `#ffed80`. |
| `p_organ.glb` | Signal Organ | 2.4 × 1.2 × 3.5 | Pipe organ built from speaker cones and conduit. Mint `#8cffcc`. |
| `p_spire.glb` | Relay Spire | 3 × 3 base, 9 tall | Lattice broadcast tower with a beacon at the top. Peach `#ffc280`. |
| `p_van.glb` | Wrecked Van | 4.2 × 2.2 × 2.4 | Overturned outside-broadcast van with a satellite dish. Bone `#ebe6d1`. |
| `p_barricade.glb` | Barricade Yard | about 2.4 long, 1.1 tall | Sawhorse barricade with sandbags. Grey. |
| `prop_monitor.glb`, `prop_cabinet.glb`, `prop_rubble.glb`, `prop_lamp.glb` | edge clutter | as now: about 0.9, 0.8, 1.3 wide | Dead CRT monitor, equipment cabinet, low rubble, lamp post. |
| `i_turret.glb`, `i_spikes.glb`, `i_snare.glb`, `i_mine.glb` | build-mode items | at most 1.3 across | Tripod sentry gun, spike trap plate, hum-snare coil, vacuum-tube mine. |

## 3. Sound effects (Reaper): `assets/sfx/`

Format: **OGG Vorbis, mono, 44.1 kHz**, quality about 4.
- Peaks at −1 dBFS, roughly matched loudness.
- Trim silence; short fade-outs.
- Make 3 variations where marked (×3), named `_1`, `_2`, `_3`.

Style: analog, electrical, tape and radio. Think hum, crackle, relay clicks, degaussing thunks and detuned carriers, not sci-fi lasers.

| File | Moment | Length |
|---|---|---|
| `swing` (×3), `swing_hit` (×3) | Breaker swing and impact | 0.2–0.4 s |
| `tuner` (×3) | sidearm shot | 0.2 s |
| `scatter` (×3) | shotgun blast | 0.5 s |
| `carrier` (×3) | automatic shot (fires about 10/s, so keep it tight) | 0.12 s |
| `lance_charge` | coil charge-up, rising over 4 steps | 1.6 s |
| `lance_fire` | beam discharge | 0.8 s |
| `hit` (×3), `kill` (×3) | static takes damage / dissolves | 0.15 / 0.5 s |
| `hurt` (×3) | player takes damage | 0.3 s |
| `dash` | dash whoosh | 0.3 s |
| `jump`, `land` | jump / landing thud | 0.2 s |
| `pickup_shard`, `pickup_scrap` | signal shard / scrap coin | 0.1 s |
| `breach` | static breaking through an edge (warning) | 1 s |
| `place` | plate lands | 0.8 s |
| `levelup` | tuned deeper | 0.8 s |
| `grenade_throw`, `grenade_burst` | Degausser grenade (degauss "thunk" plus warble) | 0.3 / 1.2 s |
| `barrel` | explosive canister | 1 s |
| `spike` | spike bed strike | 0.3 s |
| `shock` | Shock Plate pulse | 0.6 s |
| `organ_chord` | Signal Organ chord (C–E–G) | 1.5 s |
| `booth_open`, `buy` | Swap Booth | 0.3 s |
| `crate_open` | Dead Drop | 0.6 s |
| `boss_in`, `boss_down` | boss arrival / defeat | 2 / 2.5 s |
| `floor_up` | reaching a new deck | 2 s |
| `surface` | reaching the surface (win sting) | 4 s |
| `ui_click`, `ui_back` | menus | 0.08 s |
| `amb_hum` | seamless room-tone loop: mains hum plus faint hiss | 8 s loop |

## 4. Music: `assets/music/`

Format: **OGG Vorbis, stereo, 44.1 kHz, about 96 kbps**.
- Each file is a **seamless loop**, 60–90 s long.
- Fade in from silence only on `title`.
- Keep a lot of headroom (peaks at −6 dBFS); sound effects sit on top.

| File | When | Mood |
|---|---|---|
| `title.ogg` | title screen | Lonely test-card tone and a slow detuned pad. |
| `b5.ogg` | B5 Dead air (start) | Almost nothing: sub drone, hiss, a distant pulse. |
| `b4.ogg` | B4 Snow | Adds a slow arpeggio buried in static. |
| `b3.ogg` | B3 Rolling picture | Uneasy rhythm: a rolling hum, about 90 BPM. |
| `b2.ogg` | B2 Ghosting | Echoing, doubled melody fragments. |
| `b1.ogg` | B1 Fine tuning | Clearest and most tonal: the signal resolving, still tense. |
| `boss.ogg` | any boss | Driving, distorted carrier wave, about 120 BPM. |
| `surface.ogg` | win screen (no loop needed) | Release: a warm, clean chord, about 30 s. |

The floor tracks should share a key (for example D minor), so the game can crossfade between them as you climb.

## Hand-back

- Push to `wyatt` with a commit like "Assets: textures, models, sfx, music".
- Partial deliveries are fine (for example, textures and sound effects first).
- Add a short `assets/NOTES.md` if anything deviates from this brief: names, sizes or missing items.
