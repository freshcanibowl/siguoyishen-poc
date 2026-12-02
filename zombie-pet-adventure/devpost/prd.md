# PRD — 主人与宠物：末日冒险

status: approved

## What We're Building

A hybrid-casual web prototype (Three.js low-poly 3D): the owner and their pet dog survive the zombie apocalypse at a small home base. By day you gather wood and food, drag wood into wall slots to build/repair defenses, and spend food to rescue/expand a survivor camp zone. At night zombies swarm the walls — the owner whacks them with a bat, the dog bites whatever gets through.

## Core Journey

1. **Day phase (60s)** — Control the owner (WASD), send the dog to fetch (click ground/trees/food crates; dog runs there, gathers, returns). Chop trees → wood; loot crates → food.
2. **Build walls** — Click a wall slot, spend 3 wood to build/repair a wall segment (HP 100). Walls ring the base.
3. **Night siege (~40s)** — Zombies spawn at map edges, walk to the nearest wall, chew it; any that break through head for the owner. Owner attacks (space/click), dog auto-defends. If the owner HP hits 0 → game over screen with nights survived.
4. **Expand the camp** — Spend 10 food at the survivor camp beacon to rescue it → second zone opens with extra trees/crates + a small campfire heal. "Expand" is the progression win condition.
5. **Survive as many nights as possible.** Score = nights survived.

## Acceptance Criteria

- Owner moves with WASD; pet follows or executes fetch commands with one click.
- Tree chopping yields wood; crates yield food; both animate to the player.
- Wall slot click + wood → wall rises (scale-in animation); damaged walls show color change.
- Night: zombies spawn, path to walls, damage them; walls break; zombies attack owner; owner and dog can kill zombies.
- Day/night cycle visibly transitions (sky/light color), with phase banner.
- Camp rescue at 10 food unlocks the expansion zone and increments a visible expansion counter.
- Game over screen shows nights survived and a restart button.
- 60 FPS-ish on desktop with ~20 simultaneous zombies (simple geometry, pooled objects).

## Non-goals

See scope.md Explicitly Cut.
