# Changelog

All notable changes to **NexusMC Core** are documented here.

## [0.1.3] - 2026-12-27

### Added
- Full Bedrock "Edit World" and in-game settings parity in NexusMC World Config:
  - **General:** World name, game mode (`Survival`, `Creative`, `Adventure`), difficulty (`Peaceful`, `Easy`, `Normal`, `Hard`), hardcore toggle, and file management actions (`Duplicate`, `Delete`, `Export`, size, and last-saved metadata).
  - **Advanced:** World seed (with copy action), `Show days played`, `Show coordinates`, recipe unlocking, fire spreads, TNT explodes, mob loot, natural regeneration, tile drops, sleep-to-skip-night, required sleeping players slider (`0%–100%`), immediate respawn, respawn block explosions, respawn radius (`0–128`), simulation distance (`4–12` chunks), starting map, bonus chest, and invisible armor toggle/notes.
  - **Multiplayer:** Multiplayer toggle, player access modes, default permissions (`Visitor`, `Member`, `Operator`), LAN visibility, friendly fire, and player waypoints.
  - **Cheats / Gamerules:** Master cheats toggle, daylight cycle modes, keep inventory, mob spawning/griefing, entity drops, weather cycle, command blocks, education features flag, and random tick speed (up to `4096` with reset).
  - **Experiments:** Gameplay and add-on creator toggles with live vs. restart-required badges and Bedrock/Java compatibility indicators.
- Persistence and sync plan for `nexusmc.db`, `server.properties`, runtime gamerules, and Geyser/Floodgate settings.

## [0.1.2] - 2026-12-17

### Added
- **Cross-Platform Release Pipeline (`npm run build`):** Automated SemVer bumping, offline Tailwind CSS v4 compilation, flat `release/<version>/` packaging, changelog generation, and multi-OS GitHub Actions publishing (Windows, Linux, macOS) to `josiahdev1/nexusmc-panel`.
- **Worlds Manager & Automatic World Auto-Save:** Switch/load previous worlds on disk, create new worlds, or delete unused worlds safely (with real MB size & last-saved timestamps), plus automatic background `save-all` every 5/10/15/30 minutes and manual `Save World Now`.
- **Minecraft-Style Edit World Configurator:** 6-tab world editor (`General`, `Advanced`, `Multiplayer`, `Cheats`, `Resource Packs`, `Worlds`) with real `<world>/level.dat` NBT seed & gamerule sync and a Zero-Player Safety Lock.
- **Full Server Management Views:** Added `Home` server hub, `Backups` manager (create/restore/delete `.zip` archives), `Schedules` runner (automated background tasks), `Startup` JVM & RAM configurator, `Database` inspector (redacted `nexusmc.db` tokens), `Plugins` manager (enable/disable/delete `.jar` plugins), `Activity` log, and `Changelogs`.
- **Bedrock Public Join Domain vs. IPv4 Tunnel IP:** Split Bedrock Public Join Domain (`*.tun.ply.gg:19132`) from IPv4-only Geyser Tunnel IP so Dashboard copy buttons always copy the exact player join address.

### Fixed
- **Bedrock Whitelist Resolution:** Use Floodgate `fwhitelist` when online and GeyserMC Xbox XUID lookup when offline so Bedrock players receive their real Floodgate UUIDs.
- **Real-Time NVIDIA GPU Temperature:** Fixed fractional `nvidia-smi` temperature parsing (e.g., `79.91` -> `80°C`) instead of showing `N/A`.
- **Organized Whitelist & Blocklist:** Separated Java Edition and Bedrock Edition into clean sorted sections with aligned action columns.
- **Compact Welcome Title:** Shortened default join title and removed bold overflow so welcome banners fit cleanly on Bedrock mobile and desktop screens.
- **Window Title Encoding:** Fixed window title formatting in `tauri.conf.json`.

## [0.1.1] - 2026-12-16

### Added
- **Glassmorphism Desktop Redesign:** Frosted translucent panels, unified Lucide SVG icon set, local `Poppins` + `JetBrains Mono` fonts, teal-green `#10b981` brand accent, and persistent theme/layout customization.
- **Live Server Ping & Console `/help`:** Real Java Server List Ping (SLP) and Bedrock RakNet ping monitoring, plus interactive `/help` command explorer, Tab autocomplete, and command history in Console.
- **Sandboxed File Manager:** Full server file explorer with breadcrumbs, search, editor, upload/download, rename, delete, and path-traversal protection.
- **PaperMC 26.x Upgrade & Join Diagnostics:** Dynamic PaperMC 26.x STABLE updater with pre-upgrade world backups, Geyser NetherNet (`nxs`) config sync, Windows Firewall UDP 19132 helper, and `[NexusMC Join Diag]` console diagnostics.

## [0.1.0] - 2026-12-15

### Added
- Initial **NexusMC Core** native Rust + Tauri v2 desktop application (100% offline Tailwind CSS v4, local `Poppins` & `JetBrains Mono` fonts, Lucide SVG icons, system tray) for Java (`:25565`) & Bedrock (`:19132`) cross-play Minecraft hosting.
- Real-time CPU, NVIDIA GPU, System RAM, JVM Heap, Disk, Network I/O, TPS, MSPT, and cross-play player roster telemetry.
- Dual Mode support (**Local Windows Host** + **Remote Linux `mc-panel` Client**), one-click Adoptium JDK 25+ / PaperMC / Geyser / Floodgate / ViaVersion / Playit.gg setup, and Windows NSIS/WiX SemVer release packaging.
