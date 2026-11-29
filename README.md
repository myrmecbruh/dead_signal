# Dead Channel

A first-person tile-building arena roguelike that runs in the browser. You start on one floating plate of floor, kill static that climbs up the edges, tune deeper to place new plates (3×3 cells with chasms and walls), and survive waves and bosses.

Original game; inspired by the tile-building roguelike genre.

## Run

Open `index.html` in a browser, or serve the folder:

```
npx serve .
```

Desktop: WASD, mouse, click, Space, Shift, E, 1–4, F, V, Esc. Touch: left thumb moves, right thumb looks, on-screen buttons.

## Layout

Everything currently lives in `index.html` (WebGL renderer with no libraries, game logic, UI, WebAudio).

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

1. Split `index.html` into modules (renderer, cells and pathing, enemies, placement, HUD, audio, input) with Vite.
2. Playtest in a real browser and tune spawn pacing and breach sizes.
3. Decide which features to keep.
