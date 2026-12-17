# Changelog

All notable changes to **NexusMC Core** are documented here.

## [v0.1.2] - 2026-12-17

### Added
- **Cross-Platform Release Pipeline (`npm run build`):** Automated SemVer bumping, offline Tailwind CSS v4 compilation, flat `release/<version>/` packaging, changelog generation, and multi-OS GitHub Actions publishing (Windows, Linux, macOS) to `josiahdev1/nexusmc-panel`.
- **Worlds Manager & Automatic World Auto-Save:** Switch between existing worlds on disk, create or delete worlds safely (with real MB size & last-saved timestamps), and run automatic background `save-all` every 5/10/15/30 minutes.
- **Minecraft-Style Edit World Configurator:** 6-tab world editor (`General`, `Advanced`, `Multiplayer`, `Cheats`, `Resource Packs`, `Worlds`) with real `<world>/level.dat` NBT seed & gamerule sync and a Zero-Player Safety Lock.
- **Full Server Management Views:** Added `Home` server hub, `Backups` (create/restore/delete `.zip` archives), `Schedules` (automated background tasks), `Startup` (JVM & RAM parameters), `Database` (redacted `nexusmc.db` inspector), `Plugins` (enable/disable/delete `.jar` plugins), `Activity` log, and `Changelogs`.
- **Bedrock Public Join Domain vs. IPv4 Tunnel IP:** Split Bedrock Public Join Domain (`*.tun.ply.gg:19132`) from IPv4-only Geyser Tunnel IP so Dashboard copy buttons always copy the exact player join address.

### Fixed
- **Bedrock Whitelist Resolution:** Use Floodgate `fwhitelist` when online and GeyserMC Xbox XUID lookup when offline so Bedrock players receive their real Floodgate UUIDs.
- **Real-Time NVIDIA GPU Temperature:** Fixed fractional `nvidia-smi` temperature parsing (e.g. `79.91` -> `80°C`) instead of showing `N/A`.
- **Organized Whitelist & Blocklist:** Separated Java Edition and Bedrock Edition into clean sorted sections with aligned action columns.
- **Compact Welcome Title:** Shortened default join title and removed bold overflow so welcome banners fit cleanly on Bedrock mobile and desktop screens.
- **Window Title Encoding:** Fixed window title formatting in `tauri.conf.json`.

## [v0.1.1] - 2026-12-16

### Added
- **Glassmorphism Desktop Redesign:** Frosted translucent panels, unified Lucide SVG icon set, local `Poppins` + `JetBrains Mono` fonts, teal-green `#10b981` brand accent, and persistent theme/layout customization.
- **Live Server Ping & Console `/help`:** Real Java Server List Ping (SLP) and Bedrock RakNet ping monitoring, plus interactive `/help`, Tab autocomplete, and command history in Console.
- **Sandboxed File Manager:** Full server file explorer with breadcrumbs, search, editor, upload/download, rename, delete, and path-traversal protection.
- **PaperMC 26.x Upgrade & Join Diagnostics:** Dynamic PaperMC 26.x STABLE updater with pre-upgrade world backups, Geyser NetherNet (`nxs`) config sync, Windows Firewall UDP 19132 helper, and `[NexusMC Join Diag]` console diagnostics.

## [v0.1.0] - 2026-12-15

### Added
- Initial **NexusMC Core** native Rust + Tauri v2 desktop application for Java (`:25565`) & Bedrock (`:19132`) cross-play Minecraft hosting.
- Dual Mode support (**Local Windows Host** + **Remote Linux `mc-panel` Client**), system tray minimize/restore, and one-click JDK 25 + PaperMC + Geyser + Floodgate + ViaVersion + Playit.gg setup.
