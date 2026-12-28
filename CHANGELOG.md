# Changelog

All versions of Dead Signal (called Dead Channel up to v57), newest first. Every version was published to the same Claude artifact; v39 is the first version committed to this repo.

## v69 (Wyatt fork)
- New art throughout: textured floors, walls, rails and stairs, and modelled weapons, plate centrepieces, edge clutter, barricades and builds. Layout, sizes and hitboxes are unchanged, and static still looks like static.
- Moving parts: the Relay Mast and Arc Lamp heads turn to their target, the Dead Drop lid opens, the Scatterband pump slides, the Coil Lance coils light one by one, and spike traps punch up.
- Recorded-style sound effects replace the synth beeps, quieter with distance and panned to where they happen.
- Music: a track for the title, each floor, bosses and the surface. Floor tracks cross over in time as you climb, and music dips while a menu is open. The pause menu has a Music slider.
- Browsers that cannot read the sound files keep the old synth sounds. The page is now about 8 MB, so the update check reads only the start of it.

## v68 (Wyatt fork)
- Placing and build views: drag to pan (mouse or finger); a click or tap without dragging still selects and places.
- Placing view: static entry points are pulsing red arrows pointing in (teal bar where the plate you are placing would seal one), walls are outlined in orange, and the lines between cells are softer.
- Stairs are open treads on two stringers, so you can see and walk under them; shots pass under and over, and only the treads and rail block.
- Pixel size is measured against a 1080-row screen, so the same setting looks the same on a phone and a PC (phones were much chunkier).
- Shards dropped over open air on an upper deck (by floaters) now get pulled in; Dead Drop shards spawn on their own deck.

## v67 (Wyatt fork)
- Every weapon, upgrade, plate and build has its own symbol, picked by the owner from three drafts each and drawn in the item's colour: on tune cards, the weapon list, the Swap Booth, the build panel and the plate labels while placing.

## v66 (Wyatt fork)
- Beating a boss gives a free Stairwell that you must place right away (no card, no backing out). It is no longer offered at tunes.
- Stairs climb straight up to a new plate directly above the Stairwell, with a railed hole over the stairs. From then on, plates and builds only go on the top deck.
- Phones play in landscape: a rotate prompt covers portrait and the game pauses (Android also locks the orientation in fullscreen).
- Plate labels and taps in the overhead views line up with the plates on phones where the window width is not the canvas width.

## v65 (Wyatt fork)
- No invisible walls beside stairs: the sides only block as high as the steps and rail you can see, so you can shoot and throw across a staircase.

## v64 (Wyatt fork)
- Decks are one connected level. A Stairwell is now a real staircase (12 steps across two cells, with side rails) that climbs one deck, about 9 units, onto a new landing plate above. Nothing resets: lower decks stay on the board, keep spawning their own static, and static paths up the stairs after you. You can walk back down.
- Each deck has its own static mix and clarity, which follow the deck you stand on. Stairs off the top deck (B1) lead to the surface.
- Plate placing, build mode and the minimap work on the deck you are standing on; decks above you are hidden in the overhead views.

## v63 (Wyatt fork)
A fork built from Wyatt's ideas, on the `wyatt` branch. Live at myrmecbruh.github.io/dead_signal/wyatt/ and its own Claude link.
- Floors: you start five floors down (B5 Dead air, B4 Snow, B3 Rolling picture, B2 Ghosting, B1 Fine tuning). Beating a boss gets you a Stairwell card at your next tune; lay it and step into its column of light to climb. You keep your rig, tune and weapons; the new floor starts on a fresh board, and the floors you left show far below. Each floor has its own static mix (Splitters from B4, Wardens from B3). Climbing out of B1 reaches the surface: a win, with its own ending and run-log entry.
- The higher you climb, the clearer the signal: less screen noise and scanlines, a lighter dawn-coloured void, and static that holds together better (fewer dropped flecks, steadier, more of its own colour).
- Static is easier to count in a crowd: every one has a dark core and a dark blot on the floor beneath it, and the HUD shows how many are out.
- Animations per type: Crawlers skitter on flickering legs, Splitters wobble, Hulks lumber and sway, Wardens march, Burrowers dig forward, Floaters pulse with hanging tendrils, bosses heave.
- Build mode (B, or BUILD on touch): an overhead view of your plates and a panel of builds paid for with scrap: Sentry Gun (20, shoots static within 16), Spike Trap (12, stabs static on its cell every 1.5 s), Hum Snare (10, halves static speed on its cell), Tube Mine (8, one big blast when static steps on it). Up to 6 per floor; the game waits while you build. Click a cell (or tap it twice) to build.
- Fixed a shader quirk where soft-edged sprites could draw as hard squares on some graphics drivers.

## v62
- Scaling rule: player upgrades add, enemies grow exponentially, so no build stays invincible.
- Player: damage, fire rate, move speed, turret damage, melee damage, shard value and pickup range upgrades now add (+15% each Hot Signal, and so on) instead of multiplying on top of each other. Rack parts add +12% damage.
- Static health doubles every ~6 minutes (×1.8 at 5 min, ×3.3 at 10, ×6 at 15, ×11 at 20); bite and shot damage doubles every ~8 minutes (×1.6, ×2.4, ×3.8, ×5.9). Spike plates, canisters and falls are unchanged. Bosses start near their old health and grow on the same curve.
- In a 20-minute test with an unkillable bot, incoming damage per minute used to level off around 2,000-2,500 after minute 10 (the "invincible" plateau); it now keeps climbing to about 15,000 by minute 20. A typical run still lasts about 5 minutes.

## v61
- Pause menu: "Copy run so far" copies the current run's stats (the same record the run log saves, marked in progress) without ending it, falling back to a text box to select if copying is blocked. "End run" (tap twice) ends the run and saves it to the run log with cause "ended by player".
- Menus taller than the screen (pause, shop) now scroll properly instead of being clipped at the top.

## v60
- Plate colours now follow their role, one colour family each: Ground neutral (Origin, Bare Plate, Barricade Yard, Wrecked Van), Loot gold (Swap Booth, Dead Drop, Weapon Rack), Turret orange (Relay Mast, Arc Lamp, Relay Spire), Support green (Warm Tone, Gain Plate, Signal Organ), Control purple/magenta (Hum Field, Shock Plate, Spike Bed), Mobility blue (Jump Pad, Gantry). Threat red and interface teal are no longer used by any plate. Plate lights follow their plate, and floors carry more of their colour (half, was 35%). Card and codex tags lead with the role.

## v59
- Run log: every finished run is saved on this device (last 60): version, date, character, run option, time, kills, tune, plates with ranks, weapons, every card and shop pick with its time, skills, bosses met and killed, cause of death, damage taken by source, scrap in and out, Degaussers thrown, spare lives used, lowest fps and highest quality step, screen size, and a 5-second timeline (static on screen, kills, tune, signal, fps, quality). Download or copy it from the title screen.
- Run options are listed easiest to hardest: Clear night, Standard, Heavy static.
- Entry edges are marked with one big stepped triangle pointing inward instead of three small arrows.
- Build view labels every plate already laid with its name and rank, and the hint shows any combo the slot under the cursor would make.
- Falling off the plates (torn rails, jump pads) now drops you back in from high above the last floor you stood on, through rushing TV snow, then a heavy landing (still costs 20 signal; brief invulnerability while you fall).
- Degausser looks like a spinning tube of test-pattern colour bars; its blast ring and flash use the bars too.
- Coil Lance charges itself whenever it is out; its four coils light up one after another, then it flashes and chimes when full. Auto-fire waits for full charge; a click fires early (15%+).
- Performance: the adaptive system is now a 6-step quality ladder (enemy framerate, particle cap, lights, draw distance, then render resolution and death-burst size), shown in the F3 overlay and recorded in the run log.

## v58
- Renamed to Dead Signal (title screen, browser tab, home-screen app, run summary). Saves, upgrades and settings carry over. The page keeps a hidden marker so v57 players still get the update notice.

## v57
- Degausser: a lobbed vacuum-tube grenade (G, or NADE on touch). Bounces, bursts on contact with static or after 1.1 s: up to 140 damage within 6 units, knocks back non-boss static, sets off canisters, TV-colour burst and a picture wobble (skipped with reduced shake). Start with 2, hold up to 3, +1 every 30 s, +1 from Dead Drop crates.
- HUD: TUNE bar at top centre, SIGNAL at bottom centre, boss bar under TUNE (touch layouts adjusted to match).
- Level-up cards draw the whole plate in its colour; the feature cell has a white ring; entries stay red.
- Between runs (title and game over) the page checks whether a newer version is published and offers "Update now".

## v56
- Entry points: every plate has 1-3 marked entry edges (red rail section and red arrows on the floor; the starting plate has one per side; the van has none). Static only climbs up at open entry edges and out of chasms; placing a plate against an entry seals it. Level-up card mini-maps mark entries, and the placement view shows open entries in red and the ones the new plate would seal in teal. Weapon-rack "hot" edges are its entries. Spawn-rate scaling now counts open entries.
- Floaters orbit at a shifting 6-12 range instead of hovering at 17, sometimes reverse direction, and juke sideways when your crosshair is on them (1.5 s cooldown).
- Level-up cards, shop, pause and boss cards freeze the picture behind them (no flicker, no noise) so you can read calmly. In placement view the static holds still.
- Climbers can be auto-targeted and shot down to 10 units below the edge if you can see them over the lip (2.5 units of leeway at the edge). Shots no longer pass through solid floor.
- Spare life (Lineman, tune 5) now flashes the screen, shows SPARE LIFE USED, slows time briefly and knocks static back with a ring.
- Rebalanced to the bot's ~5:00 median: PACE 0.255 (was 0.24).

## v55
- Performance: adaptive enemy framerate. When the game drops below about 57 fps (or a frame's script work passes 12 ms), static updates and redraws every 2nd, 3rd or 4th frame instead of every frame, and at the lowest two levels its clouds are 40% sparser. It steps back up after 3 s of headroom. The F3 overlay shows the current level ("enemy fps 1/N").
- Performance: corrupted plates stay in the batched floor (rebuilt only when corruption changes) instead of being redrawn piece by piece every frame.
- Breach and climber warnings are soft-edged red scanline spotlights shining up from below the edge (were blinking red slabs). Climber spotlights brighten as the static nears the top.
- Spike plates: tapered steel spikes with sharp red tips. For 0.8 s before each strike the plate pulses red faster and faster, the tips tremble up out of their holes, and a rattle plays if you are within 12 units; a metallic snap plays on the strike. Strike timing and damage unchanged.

## v54
- Title screen: tape reel upgrades are cards that always show name, cost (and how many more reels you need) and what they do, instead of hover-only tooltips. A line explains how reels are earned. "Clear reception" now says what it does.

## v53
- Touch: aim stick removed; drag anywhere on the right half to look (holding the drag fires when auto-fire is off). JUMP, DASH and weapon swap moved to a column on the right edge. Those buttons are drag-safe: a touch that slides more than 10 px turns into a look-drag instead of pressing (and still turns the view if a held press already fired); a still touch fires on release or after 0.12 s.
- Swap Booths open by themselves when you walk up (USE button and F prompt removed); after leaving, a booth re-arms once you are 5 units away.
- Explosive canisters are now red octagonal barrels with a yellow-black hazard band and a blinking warning light (they were easy to mistake for chests). They flash when their fuse is lit.
- Landscape phones: boss bar no longer overlaps the SIGNAL bar, and wave messages sit below the boss name. Dead Drop crates and weapon racks open from a little further away (3.2 and 3, were 2.4 and 2.2).

## v52
- Fixed invisible walls on Relay Spire plates: interior walls on a spire plate were solid but never drawn. They now render.
- Relay Spires now have combos: two spires side by side (Relay chain: fire twice as fast), spire next to an Amp (Boosted relay: +60% beam damage). Listed on the pause screen.

## v51
- Aim stick: hold-to-turn speed and curve back to v48 (squared curve, 3.2 rad/s). Kept a smaller instant flick (0.2, was 0.45) so the camera still starts moving the moment the thumb moves.

## v50
- Directional damage: each bite, shot or canister blast flares red, glitchy scanlines at the screen edge facing where it came from (top = ahead, bottom = behind). It follows the source as you turn, scales with damage, fades over 0.9 s, and uses the colour-blind threat colour when that option is on. The all-round red hit flash is fainter so the direction reads clearly.

## v49
- Fixed dashing through guard rails (and walls and props): movement is now split into steps of at most 0.2 units. In a test of 192 dashes at rails, escapes went from 128 to 0.
- Aim stick: moving the knob now turns the camera immediately (flick), on top of the hold-to-turn rate; softer response curve (power 1.5, was 2) and higher top speed (3.8 rad/s, was 3.2).

## v48
- Breaker swings: quick swings chain slash → backhand → overhead chop (finisher, heavier shake and thud); a fresh combo sometimes opens with a rising uppercut. Full 3D swing angles with wind-up, fast ease-out strike, small lunge, a glowing trail behind the head, a world-space spark arc that follows the swing, varied whoosh pitch, and a 1/25 s hit-pause on contact. Damage and reach unchanged.

## v47
- The first time each boss appears (Test Signal, The Anchor), the game pauses on a card explaining what it does and how to beat it. Shown once per device.
- Ground clutter (dead monitors, cabinets, rubble, lamp posts) now only sits against open edges, facing inward, and is solid for you, static and shots. Rubble is low enough to jump. The middle of every plate stays clear.
- Default pixel size is 2 (was 3 on desktop, 4 on touch). A size you already picked with V or the slider is kept.

## v46
- Balance pass aimed at runs of about 5 minutes for a new player (tuned with the new `tools/sim-bot.js`; the bot's median went from about 1:45 to about 5:00).
- Difficulty ramps about 4× slower: enemy health, spawn rate, breach size and frequency, burrowers and enemy speed now follow `PACE` (0.24) × time. Wave lengths and boss timing still use real time.
- First boss arrives at 3:00 (was 2:30), then every 2½ minutes. Boss health ×0.6 for the first, then +0.8 per boss (was ×1, +0.7). Test Signal rings fire 10 shots (+2 per later boss, was 14); boss shots deal 7 (was 10).
- Floaters: at most 5 alive (+1 per minute of ramp), shots deal 6 (was 10), fire every 2.6–3.6 s (was 1.8–2.6 s) and travel slower so they can be dodged.

## v45
- Installable as a home-screen app: web app manifest, static-and-eye icon, iPhone home-screen tags. On iPhone use Share → Add to Home Screen from the public link to play without browser bars; on Android use Install app. HUD and touch controls stay clear of the notch and home bar.

## v44
- Enemies with 3 or more eyes (Hulk, Warden, bosses) show them evenly spaced on a circle, first eye at the top. 1 eye stays centred, 2 side by side.

## v43
- Enemy static is drawn as camera-facing sprites (correct from any angle, including the overhead placement view) with soft edges, per-pixel snow and scanlines. Eyes are fuzzy CRT glows with a red/blue fringe on a soft dark smudge. All enemy static now draws in three batches, so clouds are about twice as dense.

## v42
- Enemies are now clouds of flickering, camera-facing static that swirl and shed at the edges, each with a rough body shape and faint tint. The number of red eyes shows the tier: Crawler 1; Floater, Splitter, Burrower 2; Hulk, Warden 3; bosses 5. Eyes flare before an attack and use the colour-blind threat colour. Codex entries list eye counts.

## v41
- Fullscreen button on the title screen, the pause screen and next to the pause button on phones. Hidden where the browser does not allow fullscreen (for example iPhone Safari).

## v40
- Phone controls: twin sticks. Left stick moves, right stick aims (dragging elsewhere on the right still looks). FIRE button removed: weapons fire on their own when the crosshair is on a target; with auto-fire off, holding the aim stick fires. Small JUMP above the aim stick, small weapon swap and DASH to its left. Smaller sticks and a smaller minimap on small or landscape screens.
- F3 (or the pause setting) toggles a debug overlay: FPS, draw calls, static count, spawn interval and rate, wave and breach timers, next burrower and boss.
- Fixed the TUNE bar overlapping the SIGNAL bar on narrow desktop windows.
- Code split into `src/` files, stitched by `tools/build.js` (no gameplay change).

## v39
- Auto-fire on target: guns fire when the crosshair is on an enemy (crosshair turns red), the Breaker swings when an enemy is in reach, the Coil Lance charges and fires. Toggle in pause.
- Phone layout decluttered: placement view hides health, level, timer, minimap and status labels; one-line hint; BACK button between ROTATE and PLACE; channel number and weapon list hidden on touch; SWAP button shows the current weapon; status labels stacked on the left.

## v38
- Controls list in the pause screen (keyboard, mouse and touch).

## v37
- Run options scale boss health: Heavy static +25%, Clear night −25%.
- Two more archive tapes (300 and 450 reels).

## v36
- Removed leftover code from the cut catwalk tiles; version labels aligned.

## v35
- Climbers drawn flat against the wall, legs gripping.
- Old-TV look option (contrast, saturation, dense scanlines).
- Copyable one-line run summary on the game-over screen.

## v34
- New combos: Drop zone (jump pad beside spike bed: landing slams static), Hymn (organ beside warm tone heals 3×).
- Long messages wrap on narrow screens.

## v33
- Layered weapon sounds, a drone per boss, four-note level-up chime.
- Collapsible how-to-play panel on the title screen.
- Touch HUD moved so buttons don't cover the bars.

## v32
- Touch aim assist, double-tap a slot to place, vibration on hits, bigger tap targets, coarser default pixel size on phones.
- Chasm edges: hanging cables, broken rail stubs, ledges.

## v31
- Daily seed run option with its own best time.
- Tighter layout for small screens.

## v30
- Touch controls: virtual joystick, drag to look, FIRE/JUMP/DASH/SWAP/USE/pause buttons, ROTATE and PLACE in the overhead view.

## v29
- Second boss, the Anchor: climbs an edge, tears down nearby guard rails for 8 s.
- Boss reward: choose one of three rare parts (Dead Air, Repeater, Pilot Light, Harvest).

## v28
- Accessibility: hold to fire, reduced screen shake, colour-blind threat colour, a switch to turn off batched floors.

## v27
- Settled floors, walls and rails drawn as one batched buffer for speed; shader errors shown on the title screen.

## v26
- Run modifiers on the title screen (Standard, Heavy static, Clear night).
- Codex in pause (tiles and enemies seen this run).
- Placement view names the tile and rank and marks climber-risk edges.
- Changelog on the title screen.

## v25
- Coil Lance: hold to charge, release a beam that pierces everything in line.
- Cells drop in one by one with dust; corrupted tiles grow red veins.
- Gun knockback; optional damage numbers.

## v24
- Waves with 10 s calm breaks; gentler spawn ramp.
- Warden elite (shielded front, turns slowly; shield breaks).
- Distinct floor materials per tile type.
- Fixes: breach groups respect the enemy cap; stale breaches cancelled.

## v23
- Rare landmarks: Wrecked Van (no climbers on its edges), Signal Organ (chord every 6 s damages static, heals you).
- Burrowers erupt from cracks in the floor.
- Muzzle smoke, ejected casings, Breaker swing arc.
- Game-over screen: TV switch-off animation and a run graph.
- Settings: mouse sensitivity, volume, pixel size.
- Fix: breach timers only advanced on spawn frames.

## v22
- Ambient drone that intensifies with enemy count; tiles hum nearby.
- Distance culling, particle cap, enemy cap 85.
- Channel-number readout; pause screen lists stats, skills and combos.
- Tutorial hints for new players.

## v21
- Tile combos (seven pairs).
- Weapon Rack (new weapon, but its edges draw bigger breaches), Spike Bed, Jump Pad.
- Tape archive: reels earned per run buy permanent upgrades and unlock lore.

## v20
- Orbiting demo arena behind the title screen.
- Hazard stripes on chasm edges; ribbed walls.
- Boss entrance with letterbox bars.

## v19
- Pathfinding steers around props.

## v18
- Floor set dressing (monitors, cabinets, rubble, lamps), visible forearms, CRT bezel.

## v17
- New creature models for every enemy; enemies dissolve into static on death.

## v16
- Low-resolution pixel rendering (V cycles pixel size), coloured point lights, concrete floors with grates and paint, floating lab debris.

## v15
- Tiles are 3×3 grids of cells with chasms and low walls, generated randomly.
- Placement blocked if it would cut off part of the floor.
- Floor-effect tiles fill the whole tile.
- Cell-level pathfinding; railings around chasms.
- Breaches: climbers come out of chasms in groups after a red warning.
- Version number on the title screen.

## v14
- Enemies slowed by half again.
- Props are solid (masts, lamps, booths, crates, canisters).

## v13
- Tile ranks +0 to +2.
- Barricade Yard, Dead Drop crate, Relay Spire landmark.
- Open edges raise the spawn rate; climbing edges glow red.
- Explosive canisters, Arc Lamp beam turret, Gantry catwalk.
- Scrap currency and Swap Booth shop; Feedback Loop perk.
- Three characters with skill tracks: Lineman, Tinker, Bruiser.
- The boss corrupts tiles; stand on one to reclaim it.

## v12
- Enemies at half speed; they wind up an attack instead of damaging on touch.
- Animated climb over the railing.

## v11
- Fix: enemies fell off while vaulting. No climbing on walled edges.

## v10
- Walls lowered to waist height.

## v9
- Climbers pause on the railing before vaulting in.

## v8
- Enemies path around walls; nothing shoots through walls.
- Climbers only use open edges.
- Tiles twice as big.

## v7
- Guard rails on tile edges.
- Shorter walls.
- Start with the Breaker (melee); pistol offered at the first level-up.
- Basic enemies crawl and climb the tile sides instead of flying.

## v6
- Back out of placement to the card choice.

## v5
- Short delay before level-up cards and placement accept clicks.

## v4
- Shards over the void fly to you.
- Enemies no longer overlap you or each other.

## v3
- Overhead placement view.
- Wall patterns on tiles, rotated before placing.

## v2
- Boss every 2.5 minutes.
- Splitter enemy, dash, collectible shards with Long Antenna.
- Shock Plate tile.

## v1
- First-person arena on one floating tile; level up to place more.
- Tiles: plain, Relay Mast, Warm Tone, Gain Plate, Hum Field.
- Weapons: Tuner, Scatterband, Carrier.
- Enemies: crawlers, hulks, floaters.
- Minimap, synthesized audio, best time saved.
