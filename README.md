<p align="center">
  <img src="./ui/public/og-image.png" alt="NexusMC Core — Java & Bedrock Server Panel" width="100%" />
</p>

# NexusMC Core

A native desktop server dashboard for hosting **Java Edition (`:25565`) & Bedrock Edition (`:19132`) Cross-Play Minecraft** servers using **PaperMC 26.x + Geyser-Spigot (NetherNet) + Floodgate + ViaVersion + Playit.gg**.

Available for **Windows**, **macOS (Apple Silicon & Intel)**, and **Linux** — built **100% offline** with zero telemetry tracking.

- **Download Portal:** [nexusmc-core.vercel.app](https://nexusmc-core.vercel.app)
- **Latest Release:** [`v0.1.5`](https://github.com/josiahdev1/nexusmc-panel/releases)
- **Full Changelog:** [CHANGELOG.md](./CHANGELOG.md)
- **Developed by:** [JosiahDev](https://josiahh.vercel.app/)

## App Showcase

> *Preview below uses sample demo data.*

<p align="center">
  <img src="./ui/public/app-showcase.webp" alt="NexusMC Core Desktop Dashboard Showcase" width="100%" />
</p>

---

## Download & Install

Download the latest installer for your operating system from **[GitHub Releases](https://github.com/josiahdev1/nexusmc-panel/releases)**:

| Platform | Recommended Download | Notes |
| :--- | :--- | :--- |
| **Windows (10/11 x64)** | `NexusMC Core_<version>_x64-setup.exe` or `*.msi` | Double-click to install (or run standalone `mc-panel-rust.exe`) |
| **macOS (Apple Silicon & Intel)** | `*.dmg` or `NexusMC-Core-<version>-*.app.tar.gz` | Open `.dmg` and drag **NexusMC Core** into Applications |
| **Linux (x64)** | `*.AppImage`, `*.deb`, or `*.rpm` | `chmod +x *.AppImage && ./NexusMC*.AppImage` or install `.deb`/`.rpm` |

---

## Key Features

- **Cross-Play Java + Bedrock Hosting:** Manage PaperMC 26.x, Geyser-Spigot (NetherNet), Floodgate, and ViaVersion in one place.
- **Dual Mode:** Run locally on your computer (**Local Host**) or connect over LAN to a dedicated Linux server (**Remote Client**).
- **One-Click Dependency Installer (`Versions & Resources`):** Auto-installs Adoptium **JDK 25+**, **PaperMC 26.x STABLE** (with version selector & pre-upgrade backups), **Bedrock Cross-Play Bundle**, and **Playit.gg**.
- **Real-Time Telemetry (`Dashboard`):** Live CPU, NVIDIA GPU (load, VRAM, °C temp), System RAM, JVM Heap, Disk, Network I/O, TPS, MSPT, and real Java / Bedrock ping.
- **Interactive Console (`Console`):** Authentic Minecraft event colors, `/help` command explorer, Tab autocomplete, command history, and join diagnostics.
- **Minecraft-Style World & Packs Manager (`World & Packs`):**
  - 7-tab editor (**General**, **Advanced**, **Multiplayer**, **Cheats**, **Experiments**, **Resource Packs**, **Worlds**) synced with `server.properties`, `Geyser-Spigot/config.yml`, `<world>/level.dat`, and PaperMC `game_rules.dat`.
  - **Zero-Player Safety Lock** prevents accidental edits while players are online.
  - **Worlds Switcher & Auto-Save:** Switch between worlds on disk, create new worlds, and run automatic background `save-all` every 5/10/15/30 minutes.
- **Complete Server Toolkit:** Organized Java & Bedrock **Whitelist & Bans** (Floodgate XUID support), **Backups** (`.zip` create/restore/delete), **Schedules**, **Startup** JVM parameters, **Plugins** manager, **File Manager**, **Database** inspector, **Activity** log, and **Changelogs**.

---

## First-Time Server Setup

1. Launch **NexusMC Core** and open **Minecraft → Versions & Resources**.
2. Click **Install All Missing** to automatically download JDK 25+, PaperMC 26.x, Geyser + Floodgate + ViaVersion, and Playit.gg.
3. Click **Start** in the top bar and wait until Console shows `Done!`.

---

## How to Host Publicly with Playit.gg (Java & Bedrock)

Playit.gg lets friends on different Wi-Fi networks or mobile data join without router port forwarding.

### 1. Create Your Tunnels on [playit.gg](https://playit.gg)
1. Install and sign in to the **Playit.gg** app/agent on your host computer.
2. Create **two tunnels**:
   - **Minecraft Java (TCP)** → forwards to local port **`25565`** → gives you a hostname like `your-java.tun.ply.gg`.
   - **Minecraft Bedrock (UDP / NetherNet)** → forwards to local port **`19132`** → gives you:
     - A **Join Domain** (e.g. `your-bedrock.tun.ply.gg`)
     - A **Tunnel IP + Port** (e.g. `147.185.221.xxx:19389`)
     - A **NetherNet Signaling Token** (`pnx1...`)

### 2. Configure **Network & Tunnels** in NexusMC Core
Open **Server → Network & Tunnels** and enter:
- **Java Public Join Domain (Players join):** `your-java.tun.ply.gg`
- **Bedrock Public Join Domain (Players join on `:19132`):** `your-bedrock.tun.ply.gg`
- **Bedrock Tunnel IP (IPv4 only for Geyser):** `147.185.221.xxx` *(numbers & dots only—never put `.tun.ply.gg` here)*
- **Tunnel Port:** `19389` *(the UDP port assigned by Playit.gg)*
- Click **Save**.
- Under **Geyser NetherNet Signaling (NXS)**:
  - Transport: `nethernet only`
  - Signaling: `hybrid (LAN + Public)`
  - Token: paste your Playit.gg `pnx1...` token
  - Endpoint: `https://nethernet.playit.gg`
  - Click **Save & Restart**.

### 3. Exact Addresses Players Enter in Minecraft

| Edition & Connection | Server Address | Port | Notes |
| :--- | :--- | :--- | :--- |
| **Java — Public (Friends / Internet)** | `your-java.tun.ply.gg` | *(default)* | Copy from Dashboard → Server Addresses |
| **Bedrock — Public (Friends / Mobile Data)** | `your-bedrock.tun.ply.gg` | **`19132`** | Always use port `19132` in Minecraft Bedrock (never the raw IP or `19389`) |
| **Java — Local (Same Wi-Fi / Same PC)** | `<Your-LAN-IP>` or `127.0.0.1` | `25565` | Shown automatically on Dashboard |
| **Bedrock — Local (Same Wi-Fi)** | `<Your-LAN-IP>` | `19132` | Shown automatically on Dashboard |
| **Bedrock — Same Windows PC** | `127.0.0.1` | `19132` | Click **Enable Same-PC Bedrock Loopback** in Network & Tunnels once |

---

## Troubleshooting

- **Whitelisting Bedrock Players:** Add Bedrock players in **Server → Whitelist & Bans** with platform **Bedrock (`.`)**. NexusMC Core automatically resolves Floodgate Xbox UUIDs so Bedrock players can join immediately.
- **Blank `FPS:` with Bedrock FPS Resource Packs:** If a player sees `FPS:` with no number, open Minecraft Bedrock **Settings → Video → turn `Hide Paper Doll` OFF**.
