# Dead Signal

- Never edit `index.html` directly. Edit `src/` (see README "Layout"), then run `node tools/build.js`.
- After a game-logic change: `node tools/sim.js index.html` (also `sim-meta.js`, `sim-long.js` for bigger changes).
- Balance: `node tools/sim-bot.js index.html 16` plays real runs with a new-player bot and prints median survival per character (`V=1` adds per-run lines and a damage-source breakdown). Target median is about 5:00. `PACE` in `04-state.js` is the main dial.
- Scaling rule (owner's call): player upgrades add linearly; enemy health (`EHP`) and damage (`EDM`) in `04-state.js` grow exponentially with difficulty time. Never make player upgrades multiply.
- Before committing: `node tools/build.js --check`.
- Bump the version label (title screen `vNN` in `src/template.html`, share text in `10-levelup-place.js`) and CHANGELOG.md for player-visible changes. The in-game update notice compares the title label against the published page, so always bump it (the build also writes a hidden legacy marker so pre-rename v57 pages still notice).
- Live: https://myrmecbruh.github.io/dead_signal/ (GitHub Pages from main root) and the Claude artifact https://claude.ai/artifact/PfETD1sW3aZCKoQCRsAZ1Y.
- Performance lever (owner's call): enemies are meant to look like degraded TV static, so it is always fine to make them look "worse" to save performance (fewer or larger flecks via `NP` in `13-render-frame.js`, lower-res, choppier, more dropout). Reach for this before cutting gameplay. Keep the eye count (= tier) readable.

## Wyatt fork (this branch)
- Fork of Dead Signal with floors (B5 to the surface), build mode and animated static; extra code in `src/game/15w-wyatt.js`. Test with `node tools/sim-wyatt.js index.html` too.
- Publish: build here, then copy `index.html` to `wyatt/index.html` on `main` (only change the title to "Dead Signal: Wyatt Fork"; icon links are absolute to `/dead_signal/wyatt/icons/`, and `wyatt/manifest.webmanifest` on main is the fork's own manifest) so Pages serves https://myrmecbruh.github.io/dead_signal/wyatt/; also republish the fork's own Claude artifact. Never merge this branch into main unless the owner asks.
- Art and audio: `assets/BRIEF.md` is the spec for an agent with Blender, Photoshop and Reaper; it pushes files to `assets/` on this branch. Wire them in through `src/`, keeping single-file output (embed as data) and enemies as static.
- `tools/build.js` packs `assets/` into the page through `tools/pack-assets.js`; `src/game/03b-assets.js` loads it: `mdl()` draws a model, `MAT` picks the texture for the boxes drawn next, `sfx()` plays an effect and returns false when it is not loaded (then fall back to `tone`/`hiss`). The Node sims run without assets, so also look at art and audio changes in a real browser.
