# NexusMC Core v0.1.4

## [0.1.4] - 2026-12-27

### Added
- Full Database & Migration Center: All app and server settings (Whitelist & Bans, Network & Tunnels, Backups index, Schedules, Startup JVM config, World configs, Resource Packs, Plugins, Dashboard layout, and Activity log) are now stored together in `nexusmc.db` with full table stats and redacted previews.
- One-Click Portable Export & Import: Export and import a complete app and server migration bundle (database snapshot, custom wallpaper, server configs, worlds, resource/behavior packs, plugins, and optional tunnel tokens/backups) or a database-only snapshot to move effortlessly to another PC or server with checksum validation, Downloads quick-pick list, and safe rollback.
- Real-Time Streaming Progress: Genuine byte-by-byte progress bar with active phase, current filename, live speed (MB/s), file count, ETA, and cancel support for world exports, restores, and full database/server exports and imports.
- Expanded Settings Customization: Added UI scale, panel radius, compact sidebar, reduced motion, default landing tab, tray behavior, confirmation prompts, date/time format, telemetry refresh interval, default export folder controls, backup retention, and auto-start server options.

### Changed
- Export World, Database Exports, and Full Migration Bundles now save directly to the system **Downloads** folder by default (with optional Save As, Open Folder, and Copy Path actions), and Import pickers open directly in **Downloads**.
- Locked official **NexusMC Core** app branding (`NexusMC Core` / `Java & Bedrock Host` and app logo) in Settings and About while keeping wallpaper and theme personalization fully customizable.
