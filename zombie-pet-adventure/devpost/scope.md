# Scope — 主人与宠物：末日冒险 (Owner & Pet: Apocalypse Adventure)

status: approved

## The Unique Kernel

A third-person **owner + pet duo** surviving zombie waves at a home base:
- **Owner + pet bond**: the pet dog is a controllable companion — it fetches resources, and fights zombies that attack the owner. The pair is the game's identity, not two independent units.
- **Build walls to defend**: drag resources into wall slots around the home base; walls have HP and are chewed by zombies at night.
- **Loop**: day = gather food/wood + build/repair walls; night = zombie siege; survive nights, expand the base zone.

## The POC Boundary

One day/night cycle loop, single home map, one pet (dog), one resource type trio (wood / food / scrap), wall segments with HP, wave-based zombies, base expansion (rescue a survivor camp → unlocks a second zone). Web (Three.js) low-poly 3D prototype, keyboard/mouse + on-screen buttons, runs from a static file server.

## Explicitly Cut

- Multiplayer, accounts, cloud save
- Multiple pets / pet leveling / gacha
- In-app purchases, ads, meta progression
- Boss zombies, ranged weapons (melee + pet only)
- Story cinematics
- Mobile touch joystick tuning (buttons work on desktop; mobile is best-effort)
- Real Unity/DOTS implementation — this is a Three.js playable prototype proving the loop
