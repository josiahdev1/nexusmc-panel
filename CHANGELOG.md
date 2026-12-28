# Changelog

All notable changes to **NexusMC Core** are documented here.

## [0.1.5] - 2026-12-28

### Added
- **Import World (`.zip` & Bedrock `.mcworld` Conversion):** Added an Import World card inside `World & Packs` → `Worlds` supporting direct Java `.zip` imports (with path-safety checks, macOS metadata skipping, wrapper-folder detection, and collision-safe auto-renaming) and built-in Bedrock `.mcworld` → Java conversion powered by Chunker CLI (downloaded or built on demand under `tools/chunker/`, with a fallback link to `chunker.app`).
- **Version Tab & Safe App Updater:** Added a dedicated **Version** item below **Versions & Resources** (with an indicator dot when a newer release exists) that silently checks for updates on launch, compares versions accurately, matches the installer for your OS, verifies SHA-256 digests when provided, and preserves all worlds, backups, configs, and `nexusmc.db`.
- **Home Version Badge & Update Alert:** Added the live app version badge and clickable `Update available` alert banner inside the **Home** Server Hub.

## [0.1.4] - 2026-12-27

### Added
- Full Database & Migration Center: All app and server settings (Whitelist & Bans, Network & Tunnels, Backups index, Schedules, Startup JVM config, World configs, Resource Packs, Plugins, Dashboard layout, and Activity log) are now stored together in `nexusmc.db` with full table stats and redacted previews.
- One-Click Portable Export & Import: Export and import a complete app and server migration bundle (database snapshot, custom wallpaper, server configs, worlds, resource/behavior packs, plugins, and optional tunnel tokens/backups) or a database-only snapshot to move effortlessly to another PC or server with checksum validation, Downloads quick-pick list, and safe rollback.
- Real-Time Streaming Progress: Genuine byte-by-byte progress bar with active phase, current filename, live speed (MB/s), file count, ETA, and cancel support for world exports, restores, and full database/server exports and imports.
- Expanded Settings Customization: Added UI scale, panel radius, compact sidebar, reduced motion, default landing tab, tray behavior, confirmation prompts, date/time format, telemetry refresh interval, default export folder controls, backup retention, and auto-start server options.

### Changed
- Export World, Database Exports, and Full Migration Bundles now save directly to the system **Downloads** folder by default (with optional Save As, Open Folder, and Copy Path actions), and Import pickers open directly in **Downloads**.
- Locked official **NexusMC Core** app branding (`NexusMC Core` / `Java & Bedrock Host` and app logo) in Settings and About while keeping wallpaper and theme personalization fully customizable.

## [0.1.3] - 2026-12-27

### Added
- Full Bedrock "Edit World" and in-game settings parity in NexusMC World Config:
  - **General:** World name, game mode (Survival, Creative, Adventure), difficulty (Peaceful, Easy, Normal, Hard), hardcore toggle, and file management actions (Duplicate, Delete, Export, size, and last-saved metadata).
  - **Advanced:** World seed (with copy action), Show days played, Show coordinates, recipe unlocking, fire spreads, TNT explodes, mob loot, natural regeneration, tile drops, sleep-to-skip-night, required sleeping players slider (0%–100%), immediate respawn, respawn block explosions, respawn radius (0–128), simulation distance (4–12 chunks), starting map, bonus chest, and invisible armor toggle/notes.
  - **Multiplayer:** Multiplayer toggle, player access modes, default permissions (Visitor, Member, Operator), LAN visibility, friendly fire, and player waypoints.
  - **Cheats / Gamerules:** Master cheats toggle, daylight cycle modes, keep inventory, mob spawning/griefing, entity drops, weather cycle, command blocks, education features flag, and random tick speed (up to 4096 with reset).
  - **Experiments:** Gameplay and add-on creator toggles with live vs. restart-required badges and Bedrock/Java compatibility indicators.
- Persistence and sync for nexusmc.db, server.properties, runtime gamerules, and Geyser/Floodgate settings.

## [0.1.2] - 2026-12-17

### Added
- Worlds Manager & Automatic World Auto-Save: Switch/load previous worlds on disk, create new worlds, or delete unused worlds safely (with real MB size & last-saved timestamps), plus automatic background save-all every 5/10/15/30 minutes and manual Save World Now.
- Minecraft-Style Edit World Configurator: 6-tab world editor (General, Advanced, Multiplayer, Cheats, Resource Packs, Worlds) with real <world>/level.dat NBT seed & gamerule sync and a Zero-Player Safety Lock.
- Full Server Management Views: Home server hub, Backups manager (create/restore/delete .zip archives), Schedules runner (automated background tasks), Startup JVM & RAM configurator, Database inspector (redacted nexusmc.db tokens), Plugins manager (enable/disable/delete .jar plugins), Activity log, and Changelogs.
- Bedrock Public Join Domain vs. IPv4 Tunnel IP: Split Bedrock Public Join Domain (*.tun.ply.gg:19132) from IPv4-only Geyser Tunnel IP so Dashboard copy buttons always copy the exact player join address.

### Fixed
- Bedrock Whitelist Resolution: Use Floodgate fwhitelist when online and GeyserMC Xbox XUID lookup when offline so Bedrock players receive their real Floodgate UUIDs.
- Real-Time NVIDIA GPU Temperature: Fixed fractional nvidia-smi temperature parsing (e.g., 79.91 -> 80°C) instead of showing N/A.
- Organized Whitelist & Blocklist: Separated Java Edition and Bedrock Edition into clean sorted sections with aligned action columns.
- Compact Welcome Title: Shortened default join title and removed bold overflow so welcome banners fit cleanly on Bedrock mobile and desktop screens.
- Window Title Encoding: Fixed server window title formatting.

## [0.1.1] - 2026-12-16

### Added
- Glassmorphism Desktop Redesign: Frosted translucent panels, unified icon set, green accent styling, and persistent theme/layout customization.
- Live Server Ping & Console /help: Real Java Server List Ping and Bedrock RakNet ping monitoring, plus interactive /help command explorer, autocomplete, and command history in Console.
- Sandboxed File Manager: Full server file explorer with breadcrumbs, search, editor, upload/download, rename, delete, and path-traversal protection.
- PaperMC Upgrade & Join Diagnostics: Dynamic server updater with pre-upgrade world backups, Bedrock cross-play config sync, firewall port helper, and join diagnostics in Console.

## [0.1.0] - 2026-12-15

### Added
- Initial NexusMC Core desktop application with system tray for Java (:25565) & Bedrock (:19132) cross-play Minecraft hosting.
- Real-time CPU, NVIDIA GPU, System RAM, JVM Heap, Disk, Network I/O, TPS, MSPT, and cross-play player roster telemetry.
- Dual Mode support (Local Windows Host + Remote Linux client) and one-click Java runtime, server jar, cross-play add-ons, and tunnel setup.
