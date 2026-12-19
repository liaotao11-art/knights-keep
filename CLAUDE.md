# Knight's Keep: project instructions

A single-file HTML5 side-view platformer that teaches the whole Grade 1 and Grade 2 math curriculum through castle mechanics. One player: a specific 1st grader, on an iPad (and iPhone) in Safari. A knight explores a castle, earns badges, and fights a dragon for the treasure. Pixel art in a chunky, saturated, near-black-outline style (original art, not any existing franchise's).

## Read first, in this order
1. `docs/DESIGN_SPEC.md` is the full spec and the source of truth. Read all of it before writing code.
2. `reference/mockup.png` shows the target look: HUD, world tiles and layout. Its knight and golem are placeholders; use the approved character art in `assets/` instead.
3. `assets/README.md` explains the character art bundle.

## Deliverable
One self-contained `index.html` at the repo root. No build step for the player, no external assets, no network, no CDN. It must run from `file://` with the device in airplane mode. Sprite data from `assets/sprites.json` is inlined into the file as the `SPRITES` object; the source images and `assets/tools/convert.py` are build-time inputs only and are never loaded by the game.

## Hard rules (these never bend)
- Internal canvas 320 x 180, integer scaling only, `image-rendering: pixelated`. Do not raise the internal resolution.
- No `fetch`, `XMLHttpRequest`, `eval`, service worker or external fonts.
- Save under the single `localStorage` key `knights-keep-v1`, always in `try/catch`.
- The grep test must pass: no occurrence of `shop`, `purchase`, `gem` or `leaderboard` in `index.html`.
- Numbers on golems and the dragon are drawn at runtime, never baked into sprites (see "Approved character art" in the spec).
- Tap targets are at least 44 CSS pixels on the short side. Drag input is forbidden.

## The ten design principles (paste-verbatim from the spec; every room and screen must pass them)


These ten rules are non-negotiable. Each one has a test. If an implementation fails a test, the implementation is wrong, not the rule.

1. **The math is the verb.** Every obstacle is a physical thing that behaves mathematically. There is no modal question box anywhere in the game.
   - *Test:* if you could delete the arithmetic from a room and still play it, that room is wrong.
2. **Language-free by default.** No sentence is required in order to play. Rules are taught by a silent demonstration animation on first entry to each room type.
   - *Test:* a non-reader completes every room after watching the demo once.
3. **Mastery gating, no guess-past.** A room cannot be completed by cycling through options until one works.
   - *Test:* no room offers a finite option set where exhaustive tapping succeeds without cost.
4. **Representational feedback, never a red X.** A wrong answer animates the quantity so the child sees the gap.
   - *Test:* search the source for any failure path that shows only a cross, a buzzer, or the word “wrong”.
5. **No timers.** Nothing counts down. An optional gold, silver or bronze seal rewards a fast clear; it is cosmetic, off by default, and never a failure state.
   - *Test:* no game-state transition is driven by elapsed time.
6. **Low-stakes failure.** Three hearts per room. Losing them restarts that room one difficulty rung lower. The player is never ejected to the map against his will and never loses progress.
   - *Test:* no path reduces a stored skill rung by more than one step per room.
7. **Visual before symbolic, faded per skill.** Each skill starts with manipulable objects and fades to numerals only after that skill is solid.
   - *Test:* a skill at rung 1 displays no bare numeral without an accompanying quantity.
8. **No distraction economy.** Nothing in the game competes with the math for attention. Coins buy nothing.
   - *Test:* the word “shop” does not appear in the source.
9. **Short rooms.** A room is 60 to 90 seconds. A child gets a completion roughly every minute.
   - *Test:* no room requires more than 8 successful interactions to clear.
10. **One finger, large targets.** Tap only; no drag, no double-tap, no gesture. Every interactive target is at least 44 CSS pixels on the shortest side after scaling.
    - *Test:* measure every hit rectangle at the minimum supported scale factor.

Two of these come straight from the evidence. Rule 1 is the intrinsic-integration finding from Habgood and Ainsworth’s *Zombie Division* studies, where children given a free choice spent seven times longer on the version whose mechanics carried the math. Rules 3 and 4 are how ST Math works, which has the strongest independent efficacy evidence of any program in this space.


## Working method
- Build in the milestone order of the spec's "Build plan" (M0 to M7). Each milestone must be playable on its own. Do not start M3 until the Combat Hall (M2) feels right; do not start another room until then either.
- After each milestone, run the relevant acceptance tests from the spec and report which pass. Fuzz the rune-pool generator (100,000 generations per rung, zero failures) as part of M2.
- Keep the file readable: `PALETTE`, `SPRITES`, `CURRICULUM`, engine, rooms, UI in that order, with a short comment header per section. Debug hooks live behind `?debug=1` only.
- Commit at the end of every milestone with a message naming the milestone.
- When the spec is silent, pick the option that is simplest for a 6-year-old to understand and say what you chose. When the spec seems to contradict itself, stop and ask rather than guessing.
- Character sprites from the converter are a first cut. Faces, eyes, glasses and small props must be redrawn by hand (the spec's table lists each one). List finished sprites in `assets/locked.txt`.

## Verification you can do without the iPad
Serve nothing; open `index.html` in a headless browser at 320 x 180 scaled 2x and 4x, screenshot each state, and compare against `reference/mockup.png`. Final acceptance still needs the real iPad (spec: "Acceptance tests", especially "The real test").
