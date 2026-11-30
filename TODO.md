# TODO

Work top to bottom. Run `node tools/sim.js index.html` after each step that touches game logic.

## 1. Set up and verify (do first)
- [x] Serve the game locally and open it in a real browser; screenshot the title, a run, the overhead placement view, the pause screen and game over. (Headless Chromium; fixed TUNE bar overlapping SIGNAL bar on narrow desktop windows.)
- [x] Confirm shaders compile and batched floors render correctly (pause → "Batch floors" on/off should look identical).
- [x] Check the console for errors during a 5-minute run. (No errors; software GL only reached ~1 min of game time, `tools/sim.js` covers 5.5 min.)

## 2. Split into files (done, without Vite)
- [x] Split into `src/style.css`, `src/template.html` and 17 script files in `src/game/`, stitched by `node tools/build.js` into a byte-identical `index.html`. Kept as ordered fragments of one scope instead of Vite ES modules: the code shares and reassigns many globals, so real modules would have meant a risky rewrite.
- [x] `tools/sim*.js` still run against the built `index.html`, unchanged.
- [ ] Optional later: move to real ES modules with Vite once the shared state is gathered into one object.

## 3. Playtest and fix
- [ ] Desktop run with each character; note anything that feels off.
- [ ] Phone run (portrait and landscape): joystick, look drag, auto-fire, aim assist, placement taps, no overlapping UI.
- [ ] Audio: volume balance, boss drones, no stuck oscillators after game over.
- [x] Copy summary button works (or falls back cleanly). (Falls back to "Select the text to copy" when clipboard is blocked.)

## 4. Balance
- [x] Spawn pacing and wave lengths. v46: `PACE` dial, bot median about 5:00 (`tools/sim-bot.js`). Needs a human playtest.
- [ ] Breach group sizes and frequency; burrower timing.
- [x] Boss health (v46: first boss later and softer).
- [ ] Boss reward value; tile rank odds; shop prices.
- [x] Add a debug overlay (F3): enemy count, spawn rate, FPS, draw calls.

## 5. Decide what to keep
- [ ] Review the feature list in `CHANGELOG.md` and cut or simplify anything that doesn't earn its place.

## 6. Nice to have
- [x] Deploy to GitHub Pages. (https://myrmecbruh.github.io/dead_signal/)
- [ ] Gamepad support.
- [ ] Save settings and archive to an export string.
