# TODO

Work top to bottom. Run `node tools/sim.js index.html` after each step that touches game logic.

## 1. Set up and verify (do first)
- [x] Serve the game locally and open it in a real browser; screenshot the title, a run, the overhead placement view, the pause screen and game over. (Headless Chromium; fixed TUNE bar overlapping SIGNAL bar on narrow desktop windows.)
- [x] Confirm shaders compile and batched floors render correctly (pause → "Batch floors" on/off should look identical).
- [x] Check the console for errors during a 5-minute run. (No errors; software GL only reached ~1 min of game time, `tools/sim.js` covers 5.5 min.)

## 2. Split into modules (Vite)
- [ ] Scaffold Vite; move CSS to `src/style.css`, HTML shell to `index.html`.
- [ ] Split the script into modules: `render/` (gl, box, batch, lights, shaders), `world/` (tiles, cells, layouts, walls, rails, pathing), `entities/` (enemies, bosses, spawning, breaches), `player/` (movement, weapons, perks, characters), `ui/` (HUD, cards, shop, pause, title, archive), `audio/`, `input/` (mouse, keyboard, touch), `data/` (tile, enemy, weapon, perk, combo tables).
- [ ] Port `tools/sim*.js` to work against the modules (or a test build).
- [ ] Keep behaviour identical: compare screenshots and sim output before and after.

## 3. Playtest and fix
- [ ] Desktop run with each character; note anything that feels off.
- [ ] Phone run (portrait and landscape): joystick, look drag, auto-fire, aim assist, placement taps, no overlapping UI.
- [ ] Audio: volume balance, boss drones, no stuck oscillators after game over.
- [x] Copy summary button works (or falls back cleanly). (Falls back to "Select the text to copy" when clipboard is blocked.)

## 4. Balance
- [ ] Spawn pacing and wave lengths (enemies were slowed twice; check the ramp after 3, 6 and 10 minutes).
- [ ] Breach group sizes and frequency; burrower timing.
- [ ] Boss health and reward value; tile rank odds; shop prices.
- [ ] Add a debug overlay (F3): enemy count, spawn rate, FPS, draw calls.

## 5. Decide what to keep
- [ ] Review the feature list in `CHANGELOG.md` and cut or simplify anything that doesn't earn its place.

## 6. Nice to have
- [x] Deploy to GitHub Pages. (https://myrmecbruh.github.io/dead_signal/)
- [ ] Gamepad support.
- [ ] Save settings and archive to an export string.
