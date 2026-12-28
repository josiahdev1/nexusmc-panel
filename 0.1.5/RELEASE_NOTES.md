# NexusMC Core v0.1.5

## [0.1.5] - 2026-12-28

### Added
- **Import World (`.zip` & Bedrock `.mcworld` Conversion):** Added an Import World card inside `World & Packs` → `Worlds` supporting direct Java `.zip` imports (with path-safety checks, macOS metadata skipping, wrapper-folder detection, and collision-safe auto-renaming) and built-in Bedrock `.mcworld` → Java conversion powered by Chunker CLI (downloaded or built on demand under `tools/chunker/`, with a fallback link to `chunker.app`).
- **Version Tab & Safe App Updater:** Added a dedicated **Version** item below **Versions & Resources** (with an indicator dot when a newer release exists) that silently checks for updates on launch, compares versions accurately, matches the installer for your OS, verifies SHA-256 digests when provided, and preserves all worlds, backups, configs, and `nexusmc.db`.
- **Home Version Badge & Update Alert:** Added the live app version badge and clickable `Update available` alert banner inside the **Home** Server Hub.
