# Handoff to Claude Code

1. Make a new folder and copy this whole package into it (or unzip it there). Run `git init` in it.
2. Open Claude Code in that folder.
3. Paste the prompt below as your first message.

## First prompt

> Read `CLAUDE.md`, then read `docs/DESIGN_SPEC.md` in full. Then build milestones M0 and M1 only: the single-file `index.html` shell and the art system, with the approved character sprites from `assets/sprites.json` inlined, reproducing the mockup screen as a static scene. When done, show me screenshots at 2x and 4x next to `reference/mockup.png`, list what you hand-redrew in the sprites, and stop. Do not start M2 until I say so.

## Then, one milestone at a time

- "Build M2, the Combat Hall." (This is the hard one. Play it on the iPad before going on.)
- "Build M3 and M4." (engine, save, castle map)
- "Build M5, rooms in the order listed." (consider one or two rooms per session)
- "Build M6, the dragon." then "Build M7, polish."

## Open decisions to settle during the build
- Wick's glasses, the golem eyes and the knight's shield quarters need hand-redrawing at game size.
- Walk, strike and NPC reaction frames are derived by hand from the single idle poses.
- The spec's "Hoard" phase (dragon phase 3) is the least detailed section; read it before M6 and ask if anything is unclear.
