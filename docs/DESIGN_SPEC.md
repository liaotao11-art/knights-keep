# Knight’s Keep — game design spec

Dec 19, 2026 · @Tao Liao

## Overview and constraints

Knight’s Keep is a single-file HTML5 side-view platformer that teaches the whole Grade 1 and Grade 2 math curriculum through castle mechanics. A knight explores a keep floor by floor, earns heraldic quarterings on his shield for each skill mastered, and fights a dragon in the treasury at the top.

The player is one child starting at Grade 1 level. He grows into the Grade 2 content as the upper floors unlock. There are no accounts, no other players, and no network calls of any kind.

| Constraint | Value |
| --- | --- |
| Deliverable | One self-contained `.html` file, no external assets |
| Target | Safari on iPhone and iPad, portrait or landscape |
| Offline | Fully playable with no connection |
| Persistence | `localStorage`, single save slot |
| Install | Opened from Files, or added to the Home Screen |
| Session length | 5 to 15 minutes |
| Room length | 60 to 90 seconds |
| Curriculum | CCSS 1.OA, 1.NBT, 1.MD, 1.G, 2.OA, 2.NBT, 2.MD, 2.G |
| Rooms | 10 room types plus a three-phase dragon fight |
| Badges | 12 skill badges plus the dragon badge |

Explicit non-goals: no shop, no avatar customization, no premium currency, no advertising or in-app purchase, no leaderboard, no social features, no countdown timers, and no account creation.

The game must never present a modal question box. Every piece of arithmetic is expressed as something in the castle that the knight physically manipulates. Section 2 states this as a testable rule, and every room specification in section 7 is written to satisfy it.

## Design principles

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

## Art direction and asset pipeline

The look is the chunky 8/16-bit platformer idiom: heavy near-black outlines on every actor, two or three tone shading, saturated primaries, flat colour with no gradients, and blocky terrain with a bright cap row. All art is original. None of Nintendo’s characters, assets or signature objects appear.

**Internal resolution is 320 x 180.** The backing canvas is exactly that size. It is scaled to the viewport by an integer factor only, `Math.floor(Math.min(vw / 320, vh / 180))`, with `imageSmoothingEnabled = false` and `image-rendering: pixelated`. Any leftover space is letterboxed in `#0E0D1A`. Never scale by a fractional factor; half-pixels destroy the read.

### Palette

Seventeen colours for actors, plus a fixed set for terrain. Nothing outside this list.

| Key | Hex | Use |
| --- | --- | --- |
| K | `#1A162C` | Outline on every actor, near-black navy |
| S | `#DCE6F4` | Steel light |
| s | `#98AAC6` | Steel mid |
| d | `#566686` | Steel dark |
| B | `#2E70E0` | Tabard blue |
| b | `#1A44A0` | Tabard shadow |
| R | `#E64038` | Plume and heraldic red |
| r | `#A42020` | Red shadow |
| G | `#FFCE40` | Gold |
| g | `#CE9218` | Gold shadow |
| W | `#FFFFFF` | Eye glint, highlight |
| O | `#FF8E28` | Flame outer |
| Y | `#FFEA80` | Flame inner |
| E | `#7EFAA6` | Enemy eye glow |
| M | `#7684A6` | Golem body |
| m | `#4A5676` | Golem shadow |
| L | `#A4B2D2` | Golem highlight |

Terrain: wall `#4C587C` with mortar `#303A56` and highlight `#647298`; earth `#96643A` with mortar `#603C22` and highlight `#BA8652`; grass cap `#68CC60` over a one-pixel `#9CEE88` top line; sky `#60CCFF`; distant hills `#68CC60` and `#54B450`; stone window frame `#262E48`; HUD bar `#141428`.

### Sprite dimensions

| Asset | Size (px) | Frames |
| --- | --- | --- |
| Knight | 23 x 27 (strike frame drawn wider) | idle, walk, strike |
| Stone golem | 20 x 16 (also iron and granite golem) | idle, hit |
| Badge shield | 14 x 16 | 1 per quartering pair |
| Heart | 7 x 7 | full, empty |
| Strike rune | 16 x 14 | lit, dim |
| Digit glyph | 3 x 5 | 0 to 9 |
| Wall brick course | 16 x 8 | tiled, offset alternate rows |
| Stone platform block | 16 x 14 | 1 |
| Coin | 8 x 10 | 4-frame spin |

The knight is a plumed great-helm with a single eye slit, a quartered heater shield on his left arm, a blue tabard with a red chevron and gold belt, and a short sword. The helm plus plume is more than half of his 27 pixels, which is deliberately top-heavy; that proportion is what makes the silhouette read at this size. The approved art in the cast section replaces the first mockup’s sprites; the mockup remains the reference for the world, the HUD and the layout.

### Animation timing

Walk cycle 2 frames at 8 fps. Idle bob 2 frames at 2 fps. Strike 3 frames over 180 ms. Coin spin 4 frames at 10 fps. Torch flame 2 frames at 6 fps, offset per torch so they do not flicker in unison. Damage flash is 3 frames of white replacement on the sprite, 50 ms each.

### Asset pipeline

No image files are loaded at runtime. Every sprite ships as an array of ASCII strings in a `SPRITES` object near the top of the file, one character per pixel, with `.` meaning transparent. World and HUD sprites use the 17-colour palette above. The nine approved characters carry their own 24-colour palettes, stored beside their rows, so the knight keeps his red, blue and gold. At boot a loop paints each map into an offscreen `<canvas>` once; the game blits those canvases thereafter.

This keeps the whole game in one file and keeps the art editable as text. The character maps are generated from the approved source images by a build-time converter (`tools/convert.py`, described under Approved character art) and then hand-finished; the source images and the converter are build inputs only and are never loaded by the game. A `norm()` helper pads every row of a hand-drawn map to the same width. Sprites face right; the renderer produces the left-facing version by drawing to a flipped offscreen canvas at boot, never by flipping per frame.

## The cast

The game has a small, deliberate cast: one hero the child controls, one wordless helper, one enemy that reskins as it gets harder, three figures who run the puzzle rooms, and one dragon at the top. No character ever speaks; every one of them carries its meaning in its pose and its one reaction animation, so the game stays language-free. The proper names below are for this spec and for the art pipeline only — they never appear on screen.

### The knight — the player (23 x 27)

Chunky steel-grey plate in three tones over a near-black outline. A grey great-helm with a single dark eye slit and a big red plume that curls back past his shoulders. A blue tabard with a red chevron across the chest, a brown belt with a gold buckle, a short sword held point-up in his right hand, and a heater shield on his left arm. The sprite shows the shield fully quartered (gold, green, red and blue with a small charge in each quarter), which is the finished state. In play those four quarter colours are palette entries that start as plain pewter and light up as badges are earned. He has no face, only the helm slit, so he reads as “the player,” not as one specific boy.

### Pip — the page (12 x 15, the smallest sprite)

A small boy with a rosy-cheeked round face and a long floppy mustard-gold cap that trails behind him, a mustard tunic with a brown belt, brown boots, and a lit lantern held out in his right hand. He lives in the bottom corner of the HUD and never fights or takes a hit. Tapped, he lifts the lantern and mimes the next move: points at the right rune, swings an arm to show the strike. A hint is always a gesture, never a sentence. He is the whole of the optional tap-to-hear help made visible.

### The golem — the enemy (20 x 16, reskinned as the rungs climb)

One enemy, three bodies, all on the same round-bodied template (domed head, dot eyes, stubby arms and legs, a plate set into the belly), so the Combat Hall gains visual variety without any new rule. **Stone golem:** warm grey boulder in three greys, two black dot-eyes with a white glint, and a blank cream plate on its belly. **Iron golem** (higher rungs): the same build in blued steel with gold rivets down the arms and shoulders and softly glowing cyan eyes; its belly plate is a dark screen. **Granite golem** (top rungs): speckled pink-grey granite, the lightest and roughest of the three, whose belly plate is split into three labelled slots for hundreds, tens and ones. The numbers that appear on these plates in the source art are placeholders; the renderer draws the real armour value (see Approved character art). All three shatter into a counted row of fragments the instant a loaded swing matches the number.

### The room figures — Odo, Bess and Wick (27 x 33 to 32 x 34, one pose and one reaction each)

Three keepers run the puzzle rooms. They are friendly props, not enemies, and each has exactly one idle pose and one reaction animation. **Odo, the gatekeeper** (Toll Gate): a heavyset man with a dark moustache in a grey chain-mail coif, blue tunic and brown leather apron, one hand held open with a pale-blue orb floating above the palm and a gold coin pinched in the other. Underpaid, his palm stays out with the shortfall drawn as a ghost coin; overpaid, he counts change back coin by coin. **Bess, the shield-smith** (Heraldry Forge): a stocky young woman with red-orange hair tied back under a band, a green-grey tunic and brown apron with a bright ember glowing at the waist, a hammer raised in her right hand, and a small brick forge and anvil beside her feet. The forge flares amber only when the shares she is handed are equal. **Wick, the quartermaster** (Armoury and Quartermaster’s Ledger): a stooped old man, bald on top with grey side hair and round dark-rimmed glasses, in a grey-green jacket and brown apron, holding a rolled tally-chit up in one hand and a brown ledger book tucked under the other arm. In the Armoury he holds up the chit of how many are needed; in the Ledger he stands by the board as the sorted columns rise into a bar chart.

### Cinderhoard the Reckoner — the dragon (the final boss, 85 x 52, the largest sprite in the game)

A red-orange dragon reclining on a heaped hoard of gold coins, one clawed hand lifting a coin to inspect it, curling smoke rising from his nostril. Two long horns, a spined crest down his neck and back, a pale amber belly of banded scales, a folded dark-red bat-wing, and a tail that curls up in an S behind him. A plaque of three glowing digits sits on his flank; that plaque is his hide value. He is a hoarder who cannot stop counting his gold, which is why fighting him is arithmetic and why the epithet is “the Reckoner.” He is reached at eight of the twelve badges, not all twelve, and he is beaten across three phases that each draw on a different skill the child already owns: **Scales** (compose an exact three-digit strike from hundred-, ten- and one-stones), **Breath** (stand on the flagstone that is not in the skip-count sequence), and **Hoard** (the final synthesis). Beaten, he slumps aside and the vault opens.

### Approved character art

The nine images in `assets/src/` are the approved look for these characters, and the cast descriptions above were written from them. They are drawn at about twice the game’s pixel size, so each is converted down by a factor of two. The game keeps its 320 x 180 internal canvas with integer-only scaling: a 480 x 270 canvas would force a 1x scale on an iPhone, which is too small to tap.

| Character | Source file | Source grid | In-game sprite (px) | Hand-finish before M2 |
| --- | --- | --- | --- | --- |
| Knight | `knight.jpg` | 46 x 54 | 23 x 27 | Redraw the eye slit and the four shield quarters; draw the 2-frame walk and 3-frame strike from the idle pose |
| Pip | `pip.jpg` | 24 x 30 | 12 x 15 | Redraw the eye and rosy cheeks; 2-frame lantern glow |
| Wick | `wick.jpg` | not on a clean grid (about 54 x 66) | 27 x 33 | Redraw the two glasses lenses; they blur away at this size |
| Bess | `bess.jpg` | 63 x 68 | 32 x 34 | Clean the hammer and anvil edge; 2-frame forge flare |
| Odo | `odo.jpg` | 62 x 70 | 31 x 35 | Clean the orb and coin; open-palm and change-counting poses |
| Stone golem | `stone_golem.jpg` | 40 x 32 | 20 x 16 | Redraw both eyes (2 px each); blank the belly plate |
| Iron golem | `iron_golem.jpg` | 40 x 32 | 20 x 16 | Same; blank the belly screen |
| Granite golem | `granite_golem.jpg` | 40 x 32 | 20 x 16 | Same; blank the three labelled slots |
| Cinderhoard | `cinderhoard.jpg` | 170 x 104 | 85 x 52 | Blank the flank plaque; separate the claw and coin as an animated part; 2-frame smoke |

#### Conversion

Run `python3 tools/convert.py` from the `assets` folder. For each image it crops to the artwork, snaps it to its pixel grid, builds a 24-colour palette for that sprite alone, then halves it by 2 x 2 voting. Where a block is split between colours, the darker one wins, so outlines survive. Wick’s art is not on a clean grid, so he is resampled straight to size instead. The output is `sprites.json` plus preview PNGs. Treat it as a first cut: faces, eyes, glasses and small props do not survive halving and must be redrawn by hand in the JSON rows. List each finished sprite in `locked.txt` so a re-run never overwrites it.

#### Numbers are drawn by the renderer, never baked into art

The source images carry placeholder numerals (a lit “99” on the iron golem, H, T and O slots on the granite golem, “824” on the dragon’s flank). At 20 x 16 they are unreadable, and a 3 x 5 digit does not fit the small belly plates anyway. So every armour value and hide value is drawn at runtime with `text(digits)` onto a plate the renderer places over the sprite. Golem plate: 13 x 7 px, centred on the belly with its bottom edge 2 px above the feet, big enough for three 3 x 5 digits. The granite golem’s plate splits into three labelled cells when the scaffold from the combat section triggers. Dragon plaque: 15 x 9 px on the flank, drawn over the blanked area. The sprite art must therefore leave the belly and flank as plain body colour.

#### Animation the art does not provide

The images are single idle poses. Every other frame is derived by hand from the idle pose, keeping the same palette: walk is two leg poses with a 1 px body bob; strike extends the sword arm and widens the sprite to about 30 px; the golem hit frame squashes it 1 px and tints the outline; NPC reactions are one extra pose each, described in the cast entries above. Principle 5 still holds: no animation gates progress or runs against a clock.

## Technical architecture

One file, written top to bottom in the order below. Each room is a self-contained module object so rooms can be built, tested and replaced independently.

### File layout

1. `<head>` — viewport meta with `viewport-fit=cover`, `apple-mobile-web-app-capable`, title, inline `<style>`.
2. `<style>` — black full-bleed body, centred canvas, `touch-action: none`, `user-select: none`, `-webkit-tap-highlight-color: transparent`, safe-area insets.
3. `PALETTE` and `SPRITES` — the ASCII maps from section 3.
4. `SFX` — WebAudio synthesis, no audio files.
5. `CURRICULUM` — the standards catalog: code, title, target rung, owning room.
6. `Skills` — the adaptive engine of section 10.
7. `Save` — load, save, migrate, reset.
8. `Rooms` — one module per room type, each `{ id, standard, init(ctx), update(dt), draw(g), onTap(x, y), isClear() }`.
9. `Castle` — the map screen, unlock graph, router.
10. `Game` — state machine and main loop.
11. `boot()` — build sprite canvases, load save, size canvas, start loop.

### Rendering

One `<canvas>` at 320 x 180 backing store. All drawing goes through a thin `g` wrapper exposing `sprite(name, x, y, flip)`, `rect`, `text(digits)` and `tile(name, x, y, w, h)`. Nothing draws to the DOM; there is no HTML UI layer. Resize is handled by a `resize` and `orientationchange` listener that recomputes the integer scale and restyles the canvas; the backing store never changes size.

### Loop

`requestAnimationFrame` with a fixed-step accumulator at 60 Hz for logic and one draw per animation frame. Clamp `dt` to 100 ms so a backgrounded tab does not fast-forward the game. Pause the loop on `visibilitychange` and save at that moment.

### State machine

`BOOT` → `MAP` → `ROOM_INTRO` → `ROOM_PLAY` → `ROOM_CLEAR` → `BADGE?` → `MAP`

`ROOM_INTRO` plays the silent demonstration animation for that room type. It is shown in full on the first three visits to a room type, then skippable by any tap, then skipped automatically once that room’s skill reaches rung 3. `BADGE` is entered only when a mastery threshold was crossed. `PAUSE` and `PARENT` can be entered from `MAP` and `ROOM_PLAY`.

### Input

`pointerdown` and `pointerup` on the canvas, converted to internal coordinates by dividing by the current scale. A tap is a down and up inside 8 internal pixels. No drag, no gesture, no double-tap, no long-press except the deliberate two-second hold on the shield icon that opens the parent view. Arrow keys and space are wired for desktop testing only and are not required on any path.

### Audio on iOS

Safari will not start an `AudioContext` without a user gesture. Create it lazily on the first `pointerdown`, then resume it on every `visibilitychange` back to visible. If creation fails, the game runs silently; audio is never on a critical path.

### Debug hooks

Behind `?debug=1`, expose `window.KK = { state, skills, jumpToRoom(id), setRung(code, n), grantBadge(id), wipe() }` and draw a one-line overlay showing room id, standard, rung and current representation mode. Without the flag, `window.KK` is not defined.

### Hard rules

No `fetch`, no `XMLHttpRequest`, no external fonts, no CDN, no `eval`, no service worker. Everything in the file must work from `file://`.

## The castle: map, floors and progression

```text
CASTLE PROGRESSION  (unlock by badge count; every unlocked room stays open for good)

TREASURY    opens at 8 of 12 badges
  [ The dragon, three phases ]  2.NBT.B.7 . 2.NBT.A.2 . 2.MD.C.8
        ^
UPPER TOWERS  opens at 5 badges
  [ Toll Gate ] [ Armoury ] [ Moat Crossing ] [ Quartermaster's Ledger ]
        ^
GREAT HALL  opens at 2 badges
  [ Crumbling Stair ] [ Long Gallery ] [ Clock Tower ]
        ^
GROUND FLOOR  open from the start
  [ Combat Hall ] [ Counterweight Gate ] [ Heraldry Forge ]
```
Grade 1 content sits on the lower floors and Grade 2 in the towers. Eight of twelve badges opens the treasury, so no single standard can block the ending.

Unlocking is by badge count, not by room order. Within a floor every room is available at once and the child picks. Nothing is ever re-locked, and a room already unlocked stays playable for the rest of the game.

The three gates are 2 badges for the great hall, 5 for the upper towers and 8 of 12 for the treasury. The last one is deliberately short of twelve: a child who is stuck on money or on telling time still reaches the dragon on the strength of the other ten.

The map screen is the keep seen in cross-section, with a door per room and the knight standing on the floor he last played. A locked floor is drawn as scaffolding rather than as a padlock, so the castle reads as unfinished rather than forbidden.

## Core combat: the make-ten strike system

This is the spine of the game and the room type the player meets most often. It carries CCSS 1.OA.C.6 and 2.OA.B.2, decomposition and fluency within 20, and it teaches subtraction as an unknown addend (1.OA.B.4) without ever naming subtraction.

### The loop

A golem blocks the corridor (the stone golem first; the iron and granite golems follow the same rule). Its belly plate carries its **armour value**, A. The knight’s belt holds **three strike runes**, each a carved number. The player taps runes to load a swing, then taps the golem to commit it.

1. Tapping a rune adds its value to the swing and lights it gold. Tapping it again removes it. The loaded total is shown as the sword blade extending, drawn directly above the golem’s armour bar so the two lengths can be compared by eye.
2. Tapping the golem commits the swing with total T.
3. The runes refresh after every committed swing.

### The three outcomes

| Result | What happens on screen | What it teaches |
| --- | --- | --- |
| T = A | The golem shatters into exactly A fragments, which fly apart and settle in a counted row before fading | The whole was made of these parts |
| T < A | The swing lands. T blocks crumble off the armour bar, A − T remain, then the numeral updates. The golem retaliates and the knight loses a heart | Decomposition across two swings; counting on; unknown addend |
| T > A | The blade is visibly longer than the armour bar. It clangs, bounces, and deals nothing. The knight loses a heart | Overshoot is a quantity you can see, not a buzzer |

An undershoot is a legal, productive move, not a mistake. Armour 13 with runes 7, 6 and 9 can be solved as 7 then 6, which is exactly the decomposition the standard asks for. A player who always undershoots in single steps still clears the room, just slower, and the adaptive engine sees it and holds his rung.

An overshoot is the only genuine error, and it is shown as length, never as a cross or a buzzer. Principle 4 of section 2.

### Rune pool generation

For each golem, generate a pool of three rune values under these constraints, in order:

1. At least one exact solution must exist using one, two or three of the runes.
2. Rungs 1 to 3: no rune exceeds A, so an overshoot is impossible. The opening is errorless by construction.
3. Rung 4 and above: exactly one rune in the pool overshoots A on its own, as a live distractor.
4. Rung 5 and above: no single rune equals A, so a two-rune combination is forced.
5. Rung 7 and above: no pair equals A, so a three-rune combination is forced.
6. Never generate the same pool twice in a row, and never a pool whose only solution was the solution to the previous golem.

### Difficulty ladder

Eight rungs. The adaptive engine of section 10 moves the player up and down this ladder.

| Rung | Armour A | Rune values | Representation |
| --- | --- | --- | --- |
| 1 | 2 to 5 | 1 to 3 | Blocks only, no numerals |
| 2 | 5 to 10 | 1 to 5 | Blocks only |
| 3 | exactly 10 | make-ten complements | Blocks plus numeral |
| 4 | 11 to 15 | one 10, rest 1 to 6 | Blocks plus numeral |
| 5 | 11 to 20 | 2 to 9, pair forced | Blocks plus numeral |
| 6 | 11 to 20 | 2 to 9, pair forced | Numeral only |
| 7 | 20 to 50 | tens and ones, triple forced | Numeral only |
| 8 | 20 to 100 | two-digit and ones | Numeral only |

Rung 3 is the make-ten rung the room is named for and is held longer than the others: the engine requires six clean clears there rather than four before promoting.

### Hearts and failure

Three hearts per room, restored at the start of each room. Reaching zero replays the same room one rung lower with full hearts and a fresh set of golems. The player is never returned to the map against his will and never loses a badge or a stored rung by more than one step.

### Clearing the room

Three golems. A **clean clear** is all three defeated with zero overshoots and at most one undershoot each. Clean clears are what the engine counts toward promotion and mastery.

## Room specifications

Ten room types cover the Grade 1 and Grade 2 curriculum. Every one obeys principle 1: the obstacle is a physical thing that behaves mathematically, and there is no question box.

| # | Room | Standards | The verb |
| --- | --- | --- | --- |
| 1 | Combat Hall | 1.OA.C.6, 2.OA.B.2, 1.OA.B.4 | Strike for an exact total |
| 2 | Counterweight Gate | 1.OA.D.7, 1.OA.D.8, 1.NBT.B.2 | Balance a scale |
| 3 | Long Gallery | 1.NBT.C.4, 1.NBT.C.5, 2.NBT.B.8, 2.MD.B.6 | Hop a number line in tens and ones |
| 4 | Crumbling Stair | 2.OA.C.3, 2.NBT.A.2 | Step only on safe flagstones |
| 5 | Clock Tower | 1.MD.B.3, 2.MD.C.7 | Set the hands |
| 6 | Toll Gate | 2.MD.C.8 | Pay exact change |
| 7 | Moat Crossing | 1.MD.A.1, 1.MD.A.2, 2.MD.A.1 to A.4, 2.MD.B.5 | Measure and choose a plank |
| 8 | Armoury | 2.OA.C.4, 2.NBT.A.2 | Stack an array |
| 9 | Heraldry Forge | 1.G.A.1 to A.3, 2.G.A.1 to A.3 | Partition and compose a shield |
| 10 | Quartermaster’s Ledger | 1.MD.C.4, 2.MD.D.10 | Sort stores into a bar chart |

### 1. Combat Hall

Specified in full in section 6. Grade 1 instances sit on the ground floor; Grade 2 instances with two-digit armour sit in the upper towers and share the same module with a higher rung floor.

### 2. Counterweight Gate

**Object.** A portcullis held by a chain over a balance beam. The left pan carries a fixed load shown as stone blocks. The right pan is empty and the gate is shut.

**Verb.** Tap stones from a pile to load the right pan. The beam tilts live as the player loads, so the equals sign is a physical state, not a symbol. When the beam is level the chain releases and the portcullis rises.

**Feedback.** Overload tips the beam the other way and the gate drops again. Nothing is destroyed and no heart is lost; the beam simply moves. This room has no failure state at all, which is deliberate: the equal sign is the single most misunderstood symbol in early arithmetic and the room exists to let him play with it.

**Ladder.** Rung 1, loose ones up to 5. Rung 3, the pile holds ten-bundles and ones so place value is forced. Rung 5, one pan is pre-loaded with a partial amount so the unknown is an addend, not a total. Rung 7, the fixed load is a two-digit number and only ten-bundles and ones are available.

**Mastery.** Four consecutive gates opened with no more than one overload each.

### 3. Long Gallery

**Object.** A corridor whose floor is a number line, numbered at tens. A door stands at a target number.

**Verb.** Two boots on the HUD: a ten-league boot and a one-league boot. Tap to hop. The knight physically moves along the line, landing on the number he reaches.

**Feedback.** Overshooting the door is visible as standing past it; the player hops back, which is the subtraction. The landing number is spoken by the floor lighting up, not by text.

**Ladder.** Rung 1, targets within 20, ones only. Rung 3, targets within 100, tens and ones. Rung 5, start from a non-zero position. Rung 7, hundred-league boots and targets within 1000, covering 2.NBT.B.8.

**Mastery.** Four doors reached in the minimum number of hops.

### 4. Crumbling Stair

**Object.** A staircase whose flagstones carry numbers. Only some hold weight.

**Verb.** Tap the next safe stone to climb. The rule for the stair is shown by the demonstration animation, never written: two stones crumble, one holds, and the pattern is visible in the numbers.

**Feedback.** A wrong stone crumbles and the knight drops one step, with the stone’s number splitting visibly into two equal piles if it was even and failing to split if it was odd. That split animation is the whole teaching payload of the room.

**Ladder.** Rung 1, even stones hold. Rung 3, odd stones hold. Rung 5, multiples of five. Rung 7, multiples of ten, then a mixed stair where the rule changes at a landing.

**Mastery.** Two full staircases climbed with at most one crumble each.

### 5. Clock Tower

**Object.** A great clock over a locked door. A sundial beside it shows the hour the door opens.

**Verb.** Tap the hour hand and the minute hand to advance them. The door opens when the clock matches the dial.

**Feedback.** The dial and the clock sit side by side so a mismatch is a visual difference in hand angle, not a wrong answer.

**Ladder.** Rung 1, hours only. Rung 2, half hours. Rung 4, quarter hours. Rung 6, five-minute intervals. Rung 7, a digital plate beside the analogue face, matching both ways. Rung 8, a.m. and p.m. shown by the sky through the tower window.

**Mastery.** Six doors opened with at most one hand correction each.

### 6. Toll Gate

**Object.** A gatekeeper with a price board showing an amount in cents. A purse of mixed coins sits on the HUD.

**Verb.** Tap coins into the knight’s hand. The gatekeeper’s palm shows the running total as coins, not as a number, until the symbolic rung. Tap the gatekeeper to pay.

**Feedback.** Underpaying, the gatekeeper holds out his hand and the shortfall shows as a ghosted outline of the missing value. Overpaying, he gives change, counted out coin by coin, which is itself the lesson. Overpayment is therefore not an error and costs nothing.

**Ladder.** Rung 1, pennies and nickels to 10c. Rung 3, add dimes, to 50c. Rung 5, add quarters, to 99c. Rung 7, exact change required with no overpay accepted. Rung 8, dollar amounts with the `$` and `c` notation of 2.MD.C.8.

**Mastery.** Five tolls paid, at least three of them exactly, across two separate sessions.

### 7. Moat Crossing

**Object.** A gap in the floor and a rack of planks of different lengths.

**Verb.** Drag is forbidden by principle 10, so the player taps the gap to lay a measuring rod along it, then taps a plank. The rod lays out unit lengths end to end with no gaps, which is the content of 1.MD.A.2.

**Feedback.** A short plank falls into the moat and floats; the knight fishes it out. A plank that is too long will not seat. Both are visibly wrong before anything is lost.

**Ladder.** Rung 1, compare two planks directly. Rung 2, order three planks by length. Rung 3, measure the gap in unit rods. Rung 5, the rack is labelled in inches and the gap must be measured first. Rung 6, measure the same gap in two different units and see the counts differ, which is 2.MD.A.2. Rung 7, two gaps whose combined length must be found, which is 2.MD.B.5.

**Mastery.** Four crossings with the first plank chosen correctly at least three times.

### 8. Armoury

**Object.** A rack with slots and a heap of cannonballs. A quartermaster’s chit shows how many are needed.

**Verb.** Tap to place balls. They snap into rows and columns. The rack accepts only a complete rectangle.

**Feedback.** An incomplete rectangle visibly has a hole. As each row completes, its count flies up and adds to a running sum shown as repeated addition, which is the bridge to multiplication in 2.OA.C.4.

**Ladder.** Rung 1, arrays up to 2x5. Rung 3, up to 5x5. Rung 5, the chit gives a total and the player must find a rectangle that makes it. Rung 7, two rectangles that together make the total.

**Mastery.** Four racks filled, at least three on the first attempt.

### 9. Heraldry Forge

**Object.** A blank shield and a pattern card showing the arms to be made.

**Verb.** Tap a division line to cut the shield into halves, thirds or fourths. Tap a tincture to fill a share. Tap a charge to place a shape.

**Feedback.** An unequal division is visibly unequal and the forge will not fire. Equal shares in different arrangements are both accepted, which is the point of 2.G.A.3; the pattern card asks for “fourths”, not a specific arrangement, from rung 4 upward.

**Ladder.** Rung 1, name and build shapes by their defining attributes, 1.G.A.1. Rung 2, compose a shape from smaller ones, 1.G.A.2. Rung 3, halves and fourths. Rung 5, thirds, and the vocabulary of halves against fourths of the same shield. Rung 6, split a rectangle into rows and columns of equal squares, 2.G.A.2. Rung 7, triangles, quadrilaterals, pentagons, hexagons as charges.

**Mastery.** Six shields forged, at least four with no incorrect division.

This room is the one that also generates the badge art, so its output is visible on the knight for the rest of the game.

### 10. Quartermaster’s Ledger

**Object.** A storeroom of mixed supplies and an empty ledger board.

**Verb.** Tap an item to send it to its column on the board. The columns grow into a bar chart as he sorts.

**Feedback.** The board will not close until every item is filed. Then a gate question is posed physically: two doors, and the knight must walk through the one the chart answers, for example the door under the tallest bar.

**Ladder.** Rung 1, up to three categories, 1.MD.C.4. Rung 3, answer how many more or fewer. Rung 5, four categories with a picture graph, 2.MD.D.10. Rung 7, a single-unit-scale bar graph and a two-step question answered by walking.

**Mastery.** Four ledgers closed with the correct door chosen each time.

## The dragon fight

The final encounter must require synthesis, not a harder version of one room. Three phases, each drawing on a different mechanic the player already owns, and none of them timed.

The dragon is reached when eight of the twelve skill badges are earned. It is not gated on all twelve, so a child who is stuck on one standard still gets to the dragon.

### Phase 1 — Scales

The dragon’s hide shows a three-digit value, for example 346. The knight’s belt now holds **hundred-stones, ten-stones and one-stones** instead of the small runes. A strike must be composed from all three denominations and committed in a single blow.

An undershoot does not work here. Between turns the dragon’s hide regenerates by exactly ten, and that increment is shown as a single ten-stone sliding onto the hide. A player who chips away watches the number climb, and the only way through is an exact composition. This is 2.NBT.B.7 and 2.NBT.B.8 made into a win condition.

If the hide passes 500, the dragon roars and resets to its starting value rather than growing without bound. The player cannot reach an unwinnable state.

**Scaffold.** On the third failed attempt, the hide splits visually into hundreds, tens and ones columns and stays split for the rest of the phase. The problem does not get easier; the representation does.

### Phase 2 — Breath

The floor is a row of twenty flagstones, numbered. The dragon’s breath sweeps the stones that belong to a skip-count sequence, which the stones announce by glowing in order: 5, 10, 15, 20 and so on.

The knight must stand on a stone that is **not** in the sequence. The player taps a stone to move there, then taps the dragon to make it breathe. There is no clock. The dragon waits as long as the player needs, because the rhythm here is spatial, not temporal; principle 5 holds even in the boss fight.

Three successful dodges end the phase. The sequence changes each round: fives, then tens, then twos or threes. This is 2.NBT.A.2.

### Phase 3 — The hoard

The dragon breaks for the vault. The vault door carries a coin lock showing an amount, and the knight’s purse holds mixed coins. Pay the exact amount and the door opens on the treasure. The mechanic is the Toll Gate at its highest rung, 2.MD.C.8, with no overpayment accepted.

This phase has no failure state. The coins go in and come back out until the lock reads zero remaining.

### Victory

The vault opens. The treasure counts itself out in coins across the floor, the dragon curls up on what is left of the hoard rather than dying, and the knight’s shield is shown filled with every quartering he has earned. The dragon badge is the shield’s crest.

After the first victory the keep stays open. Every room remains playable, rungs keep climbing, and the dragon can be fought again at a higher rung set. There is no end screen that locks the player out of his own castle.

### Failure handling

Hearts work as in every other room: three, and running out restarts **the current phase**, never the whole fight. Phases already cleared stay cleared for that attempt and for every later attempt in the same session.

## Badges and the knight’s shield

A badge is a credential for one named skill, not a participation trophy. Each one adds a quartering to the knight’s shield, which he then carries in every room for the rest of the game. The reward is visible on the character, not filed in a menu.

### Why they are built this way

The evidence on badges is mixed and design-sensitive. A 2024 meta-analysis found a significant effect on learning achievement but an inconclusive effect on motivation. Abramovich, Schunn and Higashi found that badge acquisition patterns differ by prior knowledge and warned that badges read as external rewards can lower motivation or pull attention away from the learning goal; related work found they can disenfranchise learners with low expectancy-value. Four rules follow:

1. Every badge names a specific skill the player demonstrated. No badges for time played, days visited, or rooms entered.
2. No badge count is ever displayed as a fraction or compared to a total. The shield shows what he has, not what he lacks.
3. No content is gated behind a badge total except the dragon, and that gate is eight of twelve, so one stubborn standard never blocks the ending.
4. A badge, once earned, is never lost, even if the underlying rung later drops.

### The twelve

| Badge | Room | Standard | Earned when | Quartering |
| --- | --- | --- | --- | --- |
| Breaker of Stone | Combat Hall | 1.OA.C.6 | Combat mastery at rung 3 | Gules and argent |
| Sword of Twenty | Combat Hall | 2.OA.B.2 | Combat mastery at rung 6 | Argent and gules, sword charge |
| Keeper of the Gate | Counterweight Gate | 1.OA.D.7, 1.OA.D.8 | Gate mastery at rung 5 | Azure and or, key charge |
| Strider | Long Gallery | 1.NBT.C.4, 1.NBT.C.5 | Gallery mastery at rung 3 | Vert and or, boot charge |
| Hundred-League | Long Gallery | 2.NBT.B.8 | Gallery mastery at rung 7 | Or and vert, three chevrons |
| Sure-Footed | Crumbling Stair | 2.OA.C.3 | Stair mastery at rung 5 | Sable and argent, chequy |
| Hour-Keeper | Clock Tower | 1.MD.B.3, 2.MD.C.7 | Tower mastery at rung 6 | Argent and azure, sun charge |
| Purse-Bearer | Toll Gate | 2.MD.C.8 | Toll mastery at rung 5 | Or and gules, coin charge |
| Bridge-Layer | Moat Crossing | 2.MD.A.1 to A.4 | Crossing mastery at rung 5 | Vert and argent, bridge charge |
| Armourer | Armoury | 2.OA.C.4 | Armoury mastery at rung 5 | Sable and or, array of roundels |
| Shield-Smith | Heraldry Forge | 1.G, 2.G | Forge mastery at rung 5 | Gules and or, quartered |
| Quartermaster | Ledger | 1.MD.C.4, 2.MD.D.10 | Ledger mastery at rung 5 | Azure and vert, three bars |

The **dragon crest** sits above the shield rather than on it, and is awarded once for the first victory.

### Presentation

Awarding a badge is its own short scene, not a toast. The screen settles, the forge fires, the quartering is struck onto the shield, and the knight raises it. Under three seconds, skippable by tap, and it happens in the world rather than in a dialog.

The shield is drawn from two tincture fields and an optional charge, composed at runtime from the same 14 x 16 sprite used in the HUD. With twelve badges the shield is drawn in a rotating pair: the two most recently earned quarterings show in the HUD, and the full set is visible on the map screen by tapping the shield once. Holding it for two seconds opens the parent view instead.

## Adaptive engine

The engine keeps one record per standard and decides two things: which rung to serve, and which representation to draw it in. Nothing it tracks is ever shown to the child as a number, a level or a percentage.

### Skill record

```json
{
  "code": "1.OA.C.6",
  "rung": 4,
  "repr": "mixed",
  "recent": [1, 1, 0, 1, 1],
  "cleanTotal": 11,
  "lastSeen": 1766150400000,
  "masteredOn": null,
  "days": ["2026-12-14", "2026-12-16", "2026-12-19"]
}
```

`recent` is a rolling window of the last five attempts at the current rung, 1 for a clean clear and 0 otherwise. `days` holds the distinct calendar days on which a clean clear happened, capped at the last ten.

### Problem selection

On entering a room, draw each encounter independently:

- 70 per cent at the skill’s current rung
- 20 per cent at rung minus one, which is retrieval practice on material already learned
- 10 per cent at rung plus one, as a stretch, never more than one per room

At rung 1 the 20 per cent is redistributed to the current rung. The stretch item is never the first encounter in a room.

### Promotion and demotion

- **Promote** when four of the last five attempts at the current rung are clean clears. At rung 3 of the Combat Hall, require six of the last seven; that is the make-ten rung and it is worth holding.
- **Demote** after three consecutive non-clean clears, floor at rung 1. Demotion is silent. The room simply gets easier and nothing on screen comments on it.
- Reset `recent` on any rung change.

### Mastery

A standard is mastered when all three hold:

1. The rung is at or above the target rung listed for that standard in the curriculum table.
2. Five clean clears have been recorded at or above that rung.
3. Those clears span at least three distinct calendar days.

The third condition is the important one. It stops a single lucky session from awarding a badge and forces the spacing that makes the learning stick. Mastery awards the badge in section 9 and sets `masteredOn`.

### Interleaving after mastery

A mastered standard does not retire. It re-enters the rotation at a decaying rate: once every 6 rooms for the first week after mastery, then once every 12, then once every 24, floor at once every 24. If a mastered standard produces two consecutive non-clean clears, it returns to active rotation at its current rung and the badge stays.

### Representation fading

Each skill carries `repr`, one of `concrete`, `mixed` or `symbolic`.

| Transition | Trigger |
| --- | --- |
| concrete to mixed | Rung reaches 4 |
| mixed to symbolic | Rung reaches 6 |
| symbolic back to mixed | Two consecutive demotions |

Fading is per skill, not global. A child can be symbolic on addition and concrete on money at the same time, which is normal and must not be smoothed over.

### Room selection on the map

The map offers every unlocked room. It does not force an order. A soft nudge is the only steering: the room whose standard has the oldest `lastSeen` has its door torch lit brighter and its banner unfurled. Nothing is locked for being stale, and the child can replay any room he likes as often as he likes.

### What the engine must never do

Show a rung number, a streak, a percentage, a star rating out of five, or any comparison to another child or to a norm. Announce a demotion. Block a room that has been unlocked. Change difficulty inside a room that is already in progress.

## Accessibility, audio and the parent view

### Reading is the hidden failure point

A first grader’s reading usually lags his math by a year, so a word problem measures reading, not arithmetic. The game is therefore built language-free: no sentence is required on any path. Rules arrive as a silent demonstration animation the first three times a room type is entered.

Narration is the optional layer on top. A speaker icon in the corner of every room reads a single sentence describing the goal, using `window.speechSynthesis` with no audio files. It is on for the first three visits to each room type and off thereafter, and can be toggled at any time. If `speechSynthesis` is unavailable the icon is hidden and nothing else changes.

### Visual

- Never encode meaning in colour alone. Quantity is carried by count and length, identity by shape and numeral.
- Body text and numerals are drawn from the 3 x 5 pixel font on a flat field with at least 4.5:1 contrast against it.
- Honour `prefers-reduced-motion`: cut screen shake to zero, reduce particle counts by three quarters, and replace the badge-forge flash with a fade.
- No strobing. No element flashes faster than 3 Hz anywhere.

### Motor

- Tap only. No drag, no swipe, no pinch, no double-tap, no timed input.
- Every interactive target is at least 44 CSS pixels on its shortest side after scaling. At scale factor 4 that means an internal target of 11 pixels; at scale 2 it means 22. The hit rectangle may be larger than the drawn sprite and usually should be.
- The one long-press in the game is the deliberate two-second hold that opens the parent view, placed on the shield icon where a child’s stray press does no harm.
- Mis-taps are forgiving: a tap within 4 internal pixels of a target’s edge counts as a hit, and the nearest target wins ties.

### Audio

All sound is synthesised through WebAudio; there are no audio files.

| Event | Sound |
| --- | --- |
| Correct, exact | Four-note rising pentatonic figure, square wave, 180 ms |
| Partial, undershoot | Single soft mid tone, triangle wave, never harsh |
| Overshoot | Low dull clang, short, lower in volume than the success cue |
| Coin | Short two-note blip |
| Badge forged | Eight-note fanfare, the only sound longer than half a second |
| Ambient | Torch crackle, filtered noise, very low in the mix |

The failure cue is deliberately quieter and shorter than the success cue. A loud error sound is the audio equivalent of a red X. A mute toggle sits on the map screen and persists in the save.

### Parent view

Hold the shield icon for two seconds. A plain page, no game art, listing for each of the standards:

- The standard code and a one-line plain-English description
- Where he is on that skill, expressed in words, not numbers: “just starting”, “getting there”, “solid”, “mastered”
- The date last practised
- One sentence on what the room is actually asking him to do

Below that: a mute toggle, a narration toggle, a speed-seal toggle (default off), an export button that copies the save JSON to the clipboard, and a reset button behind a confirm.

The parent view shows no score, no percentage, no time-on-task total and no comparison to any norm or to any other child. It exists to answer one question, which is what he is working on and whether it is moving.

## Save schema, build plan and acceptance tests

### Save schema

One `localStorage` key, `knights-keep-v1`. Written on every room clear, on badge award, and on `visibilitychange` to hidden. Every read and write is wrapped in `try/catch`; if storage throws or is unavailable, the game runs from memory for the session and says nothing to the child.

```json
{
  "v": 1,
  "created": 1765900000000,
  "settings": { "mute": false, "narrate": true, "speedSeal": false },
  "badges": ["breaker-of-stone", "keeper-of-the-gate"],
  "dragon": { "defeated": false, "attempts": 0, "bestPhase": 2 },
  "rooms": { "combat": { "visits": 14, "demoSeen": 3 } },
  "skills": {
    "1.OA.C.6": {
      "rung": 4, "repr": "mixed", "recent": [1,1,0,1,1],
      "cleanTotal": 11, "lastSeen": 1766150400000,
      "masteredOn": null, "days": ["2026-12-14","2026-12-16","2026-12-19"]
    }
  }
}
```

On load, validate `v`. An unknown or missing version starts a fresh save rather than guessing. Any skill code present in `CURRICULUM` but absent from the save is created at rung 1; any code in the save that is not in `CURRICULUM` is dropped silently. This makes adding a standard later a non-event.

### Build plan

Build in this order. Each milestone is playable on its own, which matters because the art and the feel need testing on the actual device early.

- [ ] **M0 — Shell.** One file, canvas at 320 x 180, integer scaling, resize handling, fixed-step loop, pointer input mapped to internal coordinates, debug overlay behind `?debug=1`. Draws a single test sprite. Ship this to the iPad before anything else.
- [ ] **M1 — Art system.** `PALETTE`, `SPRITES` ASCII maps, boot-time rasterisation to offscreen canvases, flipped variants, the knight's three frames, the golem, tiles, torches, coins, HUD. Reproduce the mockup screen as a static scene, with the approved character sprites from `assets/sprites.json` in place of the mockup's placeholder knight and golem.
- [ ] **M2 — Combat Hall.** Section 6 in full: rune pool generation, the three outcomes with their animations, hearts, the eight-rung ladder, clean-clear detection. This is the hardest room and the one that proves the design. Do not start another room until this feels right in the hand.
- [ ] **M3 — Engine and save.** Skill records, selection, promotion, demotion, mastery, representation fading, `localStorage`. Wire the Combat Hall to it.
- [ ] **M4 — Map and progression.** Castle map screen, unlock graph, room router, badge award scene, the shield composing from quarterings.
- [ ] **M5 — The other nine rooms.** In this order, cheapest first: Counterweight Gate, Crumbling Stair, Long Gallery, Clock Tower, Toll Gate, Armoury, Heraldry Forge, Moat Crossing, Quartermaster's Ledger.
- [ ] **M6 — The dragon.** Three phases, victory scene, the keep staying open afterwards.
- [ ] **M7 — Polish.** Audio, narration, reduced-motion handling, parent view, the demonstration animations for every room type.

### Acceptance tests

Run all of these on the target iPad before calling it done.

**Principles**

- [ ] No modal question box appears anywhere in the game, in any room, at any rung.
- [ ] Every room can be completed by a player who cannot read a single word.
- [ ] No failure path shows only a cross, a buzzer or the word "wrong".
- [ ] No game-state transition anywhere is driven by elapsed time.
- [ ] Grep the source: no occurrence of `shop`, `purchase`, `gem`, `leaderboard`.
- [ ] No rung number, percentage or star rating is visible to the child on any screen.

**Mechanics**

- [ ] At Combat Hall rungs 1 to 3 an overshoot is impossible, because no generated rune exceeds the armour value.
- [ ] At rung 5 and above no single rune ever equals the armour value.
- [ ] At rung 7 and above no pair of runes ever equals the armour value.
- [ ] Every generated rune pool has at least one exact solution. Fuzz this: 100,000 generations at each rung, zero failures.
- [ ] Losing all hearts replays the same room one rung lower with full hearts and never returns to the map.
- [ ] Dragon phase 1 hide value never exceeds 500 and never becomes unsolvable.
- [ ] Badge award requires clean clears on at least three distinct calendar days.

**Platform**

- [ ] The file runs from `file://` with no network. Load it with the device in airplane mode.
- [ ] Rotating the device re-scales without distorting pixels and without losing game state.
- [ ] Backgrounding the app and returning does not fast-forward the game, and the save survives.
- [ ] Audio starts on the first touch and recovers after backgrounding.
- [ ] Clearing `localStorage` mid-session does not crash the game.
- [ ] Every interactive target measures at least 44 CSS pixels on its shortest side at the minimum supported scale.
- [ ] With `prefers-reduced-motion` set, no screen shake occurs anywhere.

**The real test**

- [ ] Hand it to him with no explanation and watch. If you have to say anything at all before he starts playing, the demonstration animation for that room has failed and needs rebuilding.
