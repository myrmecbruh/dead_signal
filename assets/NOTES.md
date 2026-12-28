# Asset notes

Everything in `assets/BRIEF.md` is here except where listed below. The scripts that made it are in `tools/assets/` (`textures.py` and `textures_ps.jsx`, `models.py`, `sound/sfx.py`, `sound/music.py`), each with a checker.

## Textures (`tex/`)
- Rows run top to bottom as seen: `wall_panel` has its dark foot at the bottom of the picture.
- Normal maps are green-up: `floor_plate_n`, `floor_grate_n`, `wall_panel_n`.

## Models (`models/`)
- Coordinates are the game's: Y up, metres. Weapons point to -Z. Centrepieces and turret heads face +Z, which matches `aim = 0`.
- Colour is per vertex (`COLOR_0`, linear), with soft shade baked into the hollows. There are no image textures.
- Each mesh has up to two primitives, by material name: `paint` (lit) and `glow` (the parts to draw as emissive and pulse).
- Moving parts are child nodes with their origin at the pivot. Asked for: `head` (`p_mast`, `p_lamp`), `coil1` to `coil4` (`w_lance`, `coil1` nearest the player), `lid` (`p_crate`, hinge at the back). Extra: `head` (`i_turret`), `spikes` (`i_spikes`, sink about 0.65 to hide), `pump` (`w_scatter`), `beacon` (`p_spire`), `dish` (`p_van`).
- The van lies on its side: roof to +Z, wheels to -Z.

## Sound effects (`sfx/`)
- All synthesised, so there are no third-party recordings or licences.
- `amb_hum` loops exactly at 8.000 s.

## Music (`music/`)
- Floor tracks `b5` to `b1` are all D minor, 90 BPM, 24 bars (64.000 s), with the same chord changes, so they can crossfade at the same playback position.
- `title` fades in from silence inside the file, so it also dips when it loops.
- Levels rise from `b5` (quietest) to `boss`, on purpose.

## Size
- `assets/` is 6.9 MB, a little over the 6 MB target. Music is 4.6 MB of that, at about 77 kbps rather than 96. Eight tracks of a minute at 96 kbps would not fit the target.
