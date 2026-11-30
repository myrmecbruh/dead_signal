# Dead Channel

- Never edit `index.html` directly. Edit `src/` (see README "Layout"), then run `node tools/build.js`.
- After a game-logic change: `node tools/sim.js index.html` (also `sim-meta.js`, `sim-long.js` for bigger changes).
- Before committing: `node tools/build.js --check`.
- Bump the version label (title screen `v39`, share text in `10-levelup-place.js`) and CHANGELOG.md for player-visible changes.
- Live: https://myrmecbruh.github.io/dead_signal/ (GitHub Pages from main root) and the Claude artifact https://claude.ai/artifact/PfETD1sW3aZCKoQCRsAZ1Y.
