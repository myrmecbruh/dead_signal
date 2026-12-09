# Dead Signal

(Called Dead Channel up to v57.)

A first-person tile-building arena roguelike that runs in the browser. You start on one floating plate of floor, kill static that climbs up the edges, tune deeper to place new plates (3×3 cells with chasms and walls), and survive waves and bosses.

Original game; inspired by the tile-building roguelike genre.

## Wyatt fork

A fork with floors to the surface, build mode and animated static lives on the `wyatt` branch. Its built page is copied to `wyatt/index.html` here so GitHub Pages serves it at https://myrmecbruh.github.io/dead_signal/wyatt/.

## Run

Open `index.html` in a browser, or serve the folder:

```
npx serve .
```

Desktop: WASD, mouse, click, Space, Shift, E, 1–4, F, V, Esc. Touch: left thumb moves, right thumb looks, on-screen buttons.

## Layout

Edit the files in `src/`, then run `node tools/build.js` to stitch them into the single playable `index.html` (no dependencies; `--check` reports if `index.html` is stale). Commit both.

- `src/template.html` – page shell (HUD, menus); `@@STYLE@@` and `@@SCRIPT@@` mark where the parts go
- `src/style.css` – all CSS
- `src/game/NN-*.js` – the game script, joined in file-name order into one scope (they are fragments, not ES modules, so every file sees every other file's names):
  01 math and WebGL · 02 data tables · 03 audio · 04 run state · 05 plates, walls, pathing · 06 mouse and keys · 07 player damage · 08 shop · 09 enemies, weapons, bosses · 10 level-up and placing · 11 per-frame update · 12 world drawing · 13 frame render · 14 HUD · 15 main loop, archive, daily seed, attract scene · 16 touch · 17 start and settings

## Headless simulation

`tools/` holds Node scripts that stub WebGL and DOM and run simulated games to catch runtime errors:

```
node tools/sim.js index.html        # 3 characters, ~5.5 min each
node tools/sim-meta.js index.html   # game over, archive, attract scene
node tools/sim-long.js index.html   # 15 min run with bosses
```

They cannot check rendering, touch, audio or feel.

## Known untested areas

- Batched static geometry (v27). Pause → untick "Batch floors" if floors look wrong.
- Touch controls, aim assist, vibration.
- Audio mix and boss drones.
- Clipboard copy on the game-over screen.

## Suggested next steps

1. Playtest in a real browser and tune spawn pacing and breach sizes.
2. Decide which features to keep.
