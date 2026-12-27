# NexusMC Core v0.1.3

## [0.1.3] - 2026-12-27

### Added
- Full Bedrock "Edit World" and in-game settings parity in NexusMC World Config:
  - **General:** World name, game mode (`Survival`, `Creative`, `Adventure`), difficulty (`Peaceful`, `Easy`, `Normal`, `Hard`), hardcore toggle, and file management actions (`Duplicate`, `Delete`, `Export`, size, and last-saved metadata).
  - **Advanced:** World seed (with copy action), `Show days played`, `Show coordinates`, recipe unlocking, fire spreads, TNT explodes, mob loot, natural regeneration, tile drops, sleep-to-skip-night, required sleeping players slider (`0%–100%`), immediate respawn, respawn block explosions, respawn radius (`0–128`), simulation distance (`4–12` chunks), starting map, bonus chest, and invisible armor toggle/notes.
  - **Multiplayer:** Multiplayer toggle, player access modes, default permissions (`Visitor`, `Member`, `Operator`), LAN visibility, friendly fire, and player waypoints.
  - **Cheats / Gamerules:** Master cheats toggle, daylight cycle modes, keep inventory, mob spawning/griefing, entity drops, weather cycle, command blocks, education features flag, and random tick speed (up to `4096` with reset).
  - **Experiments:** Gameplay and add-on creator toggles with live vs. restart-required indicators and Bedrock/Java compatibility badges.
- Persistence and sync plan for `nexusmc.db`, `server.properties`, runtime gamerules, and Geyser/Floodgate settings.
