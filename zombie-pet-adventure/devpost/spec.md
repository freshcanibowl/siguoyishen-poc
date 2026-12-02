# Spec — 主人与宠物：末日冒险

status: approved

## Stack & Where It Runs

- Plain HTML + Three.js r128 (vendored `three.min.js`), no build step.
- Serve from project root: `python -m http.server 8123` → open `http://localhost:8123/game/index.html`.
- All game code in `game/game.js` (one file, ~globals + functions), scene built procedurally — no external assets.

## Components

- `game/index.html` — canvas, HUD overlay (day/night banner, wood/food counters, owner HP bar, pet button hints, game-over panel, restart).
- `game/game.js`:
  - **Scene**: ground plane (green/brown zones), base ring of 12 wall slots (hex-ish ring), 6 trees, 4 food crates, camp beacon at far side, second expansion zone behind beacon (locked: invisible barrier).
  - **Characters**: owner (capsule + head, low-poly), pet dog (box body + legs + tail, wags when returning). Both are simple Group meshes.
  - **Zombies**: pooled (max 24), green capsule + arms, walk wobble via sine.
  - **Resources**: floating wood logs / food icons (billboarded plane) collected into counters with a fly-to-HUD feel (scale pop).
  - **Walls**: brown box segments, HP 100; color lerps brown→red as HP drops; scale-in when built.
  - **Day/night**: directional light + hemisphere light color lerp; fog color change; banner "DAY"/"NIGHT".
- Controls: WASD move, mouse click = send dog to fetch / owner attack nearest zombie (space also attacks). On-screen buttons too.

## Data Model (in-memory)

```js
state = { wood: 0, food: 0, night: 0, phase: 'day'|'night', phaseTimer,
  owner: {hp:100, pos, target}, dog: {mode:'follow'|'fetch'|'attack', carry, pos, target},
  walls: [{built, hp, pos}], zombies: [{hp, pos, target, state}],
  campRescued: false, expansionUnlocked: false, gameOver: false }
```

## Failure Modes

- WebGL unavailable → show plain message.
- Tab hidden → clamp dt to 0.1s so timers don't spiral.
- Night timer while walls all destroyed → zombies head to owner directly.

## Look and Feel

Low-poly, bright flat colors by day (Flat-Kit-like: MeshLambert + flat colors), desaturated blue-purple at night. Bouncy scale-in animations for walls, tail wag for the dog, zombie hit flash (material color pop to white). Chinese HUD labels with a casual rounded feel.
