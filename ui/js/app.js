(() => {
  "use strict";

  const CACHE_TTL_MS = 5 * 60 * 1000;
  const API_BASE = "https://api.github.com";

  const $ = (id) => document.getElementById(id);

  function resolveRepo() {
    const params = new URLSearchParams(location.search);
    const fromQuery = params.get("repo")?.trim();
    if (fromQuery && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(fromQuery)) {
      return fromQuery;
    }

    const fromAttr = document.body?.dataset?.repo?.trim();
    if (fromAttr && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(fromAttr)) {
      return fromAttr;
    }

    // Auto-infer when hosted on GitHub Pages (<owner>.github.io/<repo>/)
    const hostMatch = location.hostname.match(/^([A-Za-z0-9-]+)\.github\.io$/i);
    if (hostMatch) {
      const seg = location.pathname.split("/").filter(Boolean)[0];
      if (seg) return `${hostMatch[1]}/${seg}`;
    }

    return null;
  }

  const REPO = resolveRepo();
  const CACHE_KEY = REPO ? `gh_releases_cache_v2:${REPO}` : ""; const COMMIT_CACHE_KEY = REPO ? `gh_tag_commits_v1:${REPO}` : "";

  const state = {
    releases: [],
    repoInfo: null,
    selectedTag: null,
    tagCommits: loadJson(COMMIT_CACHE_KEY, {}),
    detected: { os: "windows", arch: "x64" },
    toastTimer: null,
    loading: false,
  };

  const ICONS = {
    windows: `<svg class="h-5 w-5 text-brand" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 5.5 10.6 4.4v7.1H3V5.5Zm8.7-1.3L21 2.8v8.7h-9.3V4.2ZM3 12.6h7.6v7.1L3 18.6v-6Zm8.7 0H21v8.6l-9.3-1.4v-7.2Z"/></svg>`,
    linux: `<svg class="h-5 w-5 text-brand" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`,
    macos: `<svg class="h-5 w-5 text-brand" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>`,
    other: `<svg class="h-5 w-5 text-brand" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>`,
    download: `<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>`,
    copy: `<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  };

  function loadJson(key, fallback) {
    if (!key) return fallback;
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, val) {
    if (!key) return;
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore quota / private mode failures
    }
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    if (!url) return "#";
    try {
      const parsed = new URL(url, location.href);
      if (["https:", "http:", "mailto:"].includes(parsed.protocol)) {
        return parsed.href;
      }
    } catch {
      // Invalid URL
    }
    return "#";
  }

  function formatBytes(bytes) {
    if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes <= 0) return "—";
    const units = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    const val = bytes / Math.pow(1024, i);
    return `${val >= 100 || i === 0 ? val.toFixed(0) : val.toFixed(val >= 10 ? 1 : 2)} ${units[i]}`;
  }

  function formatDate(iso, style = "medium") {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    if (style === "iso") return iso.slice(0, 10);
    return new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(d);
  }

  function formatNumber(n) {
    if (typeof n !== "number" || !Number.isFinite(n)) return "—";
    return new Intl.NumberFormat().format(n);
  }

  function parseSha256(digest) {
    if (!digest || typeof digest !== "string") return null;
    const cleaned = digest.trim().replace(/^sha256:/i, "");
    return /^[0-9a-f]{64}$/i.test(cleaned) ? cleaned.toLowerCase() : null;
  }

  function showToast(msg) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("toast-visible");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => el.classList.remove("toast-visible"), 2200);
  }

  async function copyText(text, label = "Copied") {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast(label);
      } catch {
        showToast("Copy failed");
      }
      ta.remove();
    }
  }

  function setSyncState(mode, text) {
    const dot = $("syncDot");
    const label = $("syncText");
    if (label) label.textContent = text;
    if (!dot) return;
    dot.className = "h-1.5 w-1.5 rounded-full ";
    if (mode === "live") dot.className += "bg-brand shadow-[0_0_8px_#10b981]";
    else if (mode === "cache") dot.className += "bg-sky-400";
    else if (mode === "warn") dot.className += "bg-amber-400";
    else dot.className += "bg-slate-400";
  }

  function setBanner(type, html) {
    const el = $("statusBanner");
    if (!el) return;
    if (!html) {
      el.className = "hidden";
      el.innerHTML = "";
      return;
    }
    const styles = {
      warn: "border-amber-400/30 bg-amber-500/10 text-amber-100",
      info: "border-sky-400/30 bg-sky-500/10 text-sky-100",
      error: "border-rose-400/30 bg-rose-500/10 text-rose-100",
    };
    const tone = styles[type] ? styles[type] : styles.info;
    el.className = `rounded-xl border px-4 py-3 text-xs ${tone}`; el.innerHTML = html; }  async function detectClient() { let os = "windows"; let arch = "x64"; const ua = navigator.userAgent || ""; const plat = navigator.platform || "";  if (/Mac/i.test(plat) || /Macintosh|Mac OS X/i.test(ua)) { os = "macos"; } else if (/Linux|X11|Ubuntu|Debian|Fedora/i.test(plat) || /Linux/i.test(ua)) { if (!/Android/i.test(ua)) os = "linux"; } else if (/Win/i.test(plat) || /Windows/i.test(ua)) { os = "windows"; }  if (/arm64|aarch64/i.test(ua)) arch = "arm64";  if (navigator.userAgentData?.getHighEntropyValues) { try { const hints = await navigator.userAgentData.getHighEntropyValues(["platform", "architecture"]); const p = (hints.platform || "").toLowerCase(); const a = (hints.architecture || "").toLowerCase(); if (p.includes("mac")) os = "macos"; else if (p.includes("linux")) os = "linux"; else if (p.includes("win")) os = "windows"; if (a.includes("arm")) arch = "arm64"; else if (a.includes("x86")) arch = "x64"; } catch { /* Ignore unsupported hints */ } }  state.detected = { os, arch }; }  function classifyAsset(name) { const n = name.toLowerCase(); const isArm = /(aarch64|arm64)/.test(n); const isX64 = /(x86_64|x64|amd64|win64)/.test(n); const archTag = isArm ? "ARM64" : isX64 ? "x64" : "";  if (n.endsWith("-setup.exe") || (n.endsWith(".exe") && /setup|installer/.test(n))) { return { os: "windows", label: `Installer (${archTag || "EXE"})`, priority: 100 };
    }
    if (n.endsWith(".msi")) {
      return { os: "windows", label: `MSI Package (${archTag || "x64"})`, priority: 85 };
    }
    if (n.endsWith(".exe")) {
      return { os: "windows", label: `Portable Executable${archTag ? ` (${archTag})` : ""}`, priority: 60 }; } if (n.endsWith(".deb")) { return { os: "linux", label: `Debian / Ubuntu (${archTag || "DEB"})`, priority: 100 };
    }
    if (n.endsWith(".appimage")) {
      return { os: "linux", label: `AppImage Portable (${archTag || "x64"})`, priority: 90 };
    }
    if (n.endsWith(".rpm")) {
      return { os: "linux", label: `Fedora / RHEL (${archTag || "RPM"})`, priority: 80 }; } if (n.includes("linux") && /\.(tar\.gz|tgz|tar\.xz|zip)$/.test(n)) { return { os: "linux", label: `Archive (${archTag || "TAR.GZ"})`, priority: 55 };
    }
    if (n.endsWith(".dmg")) {
      const chip = isArm ? "Apple Silicon" : isX64 ? "Intel" : "Universal";
      return { os: "macos", label: `Disk Image (${chip})`, priority: isArm ? 96 : 95 };
    }
    if (n.endsWith(".app.tar.gz") || ((n.includes("darwin") || n.includes("macos")) && /\.(tar\.gz|tgz|zip)$/.test(n))) {
      const chip = isArm ? "Apple Silicon" : isX64 ? "Intel" : "macOS";
      return { os: "macos", label: `App Archive (${chip})`, priority: n.endsWith(".app.tar.gz") ? 65 : 50 }; } if (n.includes("win") && /\.(zip|tar\.gz|7z)$/.test(n)) { return { os: "windows", label: `Archive (${archTag || "ZIP"})`, priority: 45 };
    }
    return { os: "other", label: "Package / File", priority: 10 };
  }

  function pickRecommendedAsset(assets, detected) {
    if (!assets.length) return null;
    const osAssets = assets.filter((a) => classifyAsset(a.name).os === detected.os);
    const pool = osAssets.length ? osAssets : assets;

    return [...pool].sort((a, b) => {
      const ca = classifyAsset(a.name);
      const cb = classifyAsset(b.name);
      const aMatch =
        (detected.arch === "arm64" && /(aarch64|arm64)/i.test(a.name)) ||
        (detected.arch === "x64" && /(x86_64|x64|amd64)/i.test(a.name));
      const bMatch =
        (detected.arch === "arm64" && /(aarch64|arm64)/i.test(b.name)) ||
        (detected.arch === "x64" && /(x86_64|x64|amd64)/i.test(b.name));
      if (aMatch !== bMatch) return aMatch ? -1 : 1;
      return cb.priority - ca.priority;
    })[0];
  }

  function renderInline(text) {
    const tokens = [];
    let s = String(text ?? "");

    // Stash inline code spans before escaping/formatting
    s = s.replace(/`([^`]+)`/g, (_, code) => {
      const id = tokens.push(`<code>${esc(code)}</code>`) - 1;
      return `\u0000CODE${id}\u0000`;
    });

    s = esc(s);

    // Markdown links [label](url)
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
      const href = safeUrl(url.replace(/&amp;/g, "&"));
      if (href === "#") return label;
      return `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    });

    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/~~([^~]+)~~/g, "<del>$1</del>");
    s = s.replace(/(^|[^\*])\*([^*\n]+)\*/g, "$1<em>$2</em>");

    s = s.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => tokens[Number(idx)] || "");
    return s;
  }

  function renderMarkdown(md) {
    if (!md || !md.trim()) {
      return `<p class="text-slate-400">No release notes provided for this release.</p>`;
    }

    const lines = md.replace(/\r\n?/g, "\n").split("\n");
    const out = [];
    const listStack = [];
    let inCode = false;
    let codeBuf = [];

    const closeListsTo = (indent) => {
      while (listStack.length && listStack[listStack.length - 1].indent > indent) {
        out.push(`</${listStack.pop().tag}>`);
      }
    };

    const closeAllLists = () => {
      while (listStack.length) out.push(`</${listStack.pop().tag}>`);
    };

    for (const rawLine of lines) {
      if (rawLine.trim().startsWith("```")) {
        closeAllLists();
        if (inCode) {
          out.push(`<pre><code>${esc(codeBuf.join("\n"))}</code></pre>`);
          codeBuf = [];
          inCode = false;
        } else {
          inCode = true;
        }
        continue;
      }

      if (inCode) {
        codeBuf.push(rawLine);
        continue;
      }

      const trimmed = rawLine.trim();
      if (!trimmed) {
        closeAllLists();
        continue;
      }

      if (/^---+$|^\*\*\*+$/.test(trimmed)) {
        closeAllLists();
        out.push("<hr>");
        continue;
      }

      const heading = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (heading) {
        closeAllLists();
        const lvl = heading[1].length;
        out.push(`<h${lvl}>${renderInline(heading[2])}</h${lvl}>`);
        continue;
      }

      const listMatch = rawLine.match(/^(\s*)([-*+]|\d+\.)\s+(.+)$/);
      if (listMatch) {
        const indent = listMatch[1].replace(/\t/g, "  ").length;
        const tag = /^\d+\./.test(listMatch[2]) ? "ol" : "ul";
        const content = listMatch[3];

        if (!listStack.length) {
          out.push(`<${tag}>`);
          listStack.push({ tag, indent });
        } else {
          const top = listStack[listStack.length - 1];
          if (indent > top.indent) {
            out.push(`<${tag}>`);
            listStack.push({ tag, indent });
          } else {
            closeListsTo(indent);
            const cur = listStack[listStack.length - 1];
            if (!cur || cur.tag !== tag) {
              if (cur) out.push(`</${listStack.pop().tag}>`);
              out.push(`<${tag}>`);
              listStack.push({ tag, indent });
            }
          }
        }
        out.push(`<li>${renderInline(content)}</li>`);
        continue;
      }

      closeAllLists();
      out.push(`<p>${renderInline(trimmed)}</p>`);
    }

    if (inCode && codeBuf.length) {
      out.push(`<pre><code>${esc(codeBuf.join("\n"))}</code></pre>`);
    }
    closeAllLists();
    return out.join("\n");
  }

  function renderHeader() {
    const fallbackName = REPO ? REPO.split("/")[1] : "Releases";
    const latestRel = state.releases[0];
    const displayName = latestRel?.name
      ? latestRel.name.replace(/\s+v?\d+\.\d+[\w.-]*$/i, "").trim() || fallbackName
      : state.repoInfo?.name || fallbackName;

    const initial = displayName.charAt(0).toUpperCase() || "•";
    const bm = $("brandMark");
    if (bm && !bm.querySelector("img")) bm.textContent = initial;
    $("brandName").textContent = displayName;
    $("brandSub").textContent = REPO || "GitHub Releases";
    document.title = `${displayName} — Downloads & Releases`;

    const repoUrl = REPO ? `[https://github.com/$](https://github.com/$){REPO}` : "#";
    $("repoLink").href = safeUrl(`${repoUrl}/releases`);
    $("footerRepo").href = safeUrl(repoUrl);
    $("footerReleases").href = safeUrl(`${repoUrl}/releases`);
    $("footerIssues").href = safeUrl(`${repoUrl}/issues`);
    $("fallbackReleasesLink").href = safeUrl(`${repoUrl}/releases`);
    $("footerCopy").textContent = REPO
      ? `Synced dynamically from ${REPO} releases`
      : "Dynamic GitHub Releases portal";
  }

  function renderReleaseSelector() {
    const select = $("releaseSelect");
    select.innerHTML = "";
    state.releases.forEach((rel, idx) => {
      const opt = document.createElement("option");
      opt.value = rel.tag_name;
      const tags = [];
      if (idx === 0 && !rel.prerelease) tags.push("Latest");
      if (rel.prerelease) tags.push("Pre-release");
      opt.textContent = tags.length ? `${rel.tag_name} (${tags.join(", ")})` : rel.tag_name;
      if (rel.tag_name === state.selectedTag) opt.selected = true;
      select.appendChild(opt);
    });
    select.disabled = state.releases.length <= 1;
  }

  function renderPlatformCards(release) {
    const assets = Array.isArray(release.assets) ? release.assets : [];
    const groups = { windows: [], linux: [], macos: [], other: [] };

    for (const asset of assets) {
      const info = classifyAsset(asset.name);
      groups[info.os].push({ asset, info });
    }

    for (const key of Object.keys(groups)) {
      groups[key].sort((a, b) => b.info.priority - a.info.priority || a.asset.name.localeCompare(b.asset.name));
    }

    const cards = [
      { key: "windows", title: "Windows", desc: "EXE / MSI installers" },
      { key: "linux", title: "Linux", desc: "DEB / AppImage / RPM" },
      { key: "macos", title: "macOS", desc: "Apple Silicon & Intel" },
    ];
    if (groups.other.length) {
      cards.push({ key: "other", title: "Other", desc: "Additional packages" });
    }

    const grid = $("osGrid");
    grid.className = cards.length === 4 ? "grid gap-4 md:grid-cols-2 lg:grid-cols-4" : "grid gap-4 md:grid-cols-3";

    grid.innerHTML = cards
      .map(({ key, title, desc }) => {
        const isRec = key === state.detected.os;
        const items = groups[key];
        const itemsHtml = items.length
          ? items
              .map(({ asset, info }) => {
                const sha = parseSha256(asset.digest);
                return `
                  <div class="rounded-xl border border-white/10 bg-[#080c11]/55 p-3 transition hover:border-white/25">
                    <div class="flex items-start justify-between gap-2">
                      <div class="text-xs font-medium text-white">${esc(info.label)}</div>
                      <span class="shrink-0 font-mono text-[11px] text-slate-400">${esc(formatBytes(asset.size))}</span>
                    </div>
                    <div class="mt-1 break-all font-mono text-[10px] text-slate-500">${esc(asset.name)}</div>
                    <div class="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div class="flex items-center gap-1.5">
                        <a href="${esc(safeUrl(asset.browser_download_url))}" class="inline-flex items-center gap-1.5 rounded-lg bg-brand/15 border border-brand/35 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 transition hover:bg-brand hover:text-[#042117]">
                          ${ICONS.download}<span>Download</span>
                        </a>
                        ${
                          sha
                            ? `<button type="button" data-copy-sha="${esc(sha)}" title="Copy SHA-256 checksum" class="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1.5 text-[10px] font-mono text-slate-300 transition hover:border-white/25 hover:text-white">
                                ${ICONS.copy}<span>SHA</span>
                              </button>`
                            : ""
                        }
                      </div>
                      <span data-dl-card="${esc(asset.name)}" class="font-mono text-[10px] text-slate-500">${esc(formatNumber(asset.download_count))} dl</span>
                    </div>
                  </div>`;
              })
              .join("")
          : `<div class="rounded-xl border border-dashed border-white/10 p-4 text-center text-xs text-slate-500">No ${esc(title)} binaries attached to ${esc(release.tag_name)}.</div>`;

        return `
          <article class="glass-card flex flex-col gap-3.5 rounded-2xl p-5 ${isRec ? "os-card-recommended" : ""}">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                ${ICONS[key]}
                <div>
                  <div class="text-sm font-semibold text-white">${esc(title)}</div>
                  <div class="text-[11px] text-slate-400">${esc(desc)}</div>
                </div>
              </div>
              ${isRec ? `<span class="rounded-full border border-brand/40 bg-brand/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">Detected</span>` : ""}
            </div>
            <div class="flex flex-col gap-2.5">${itemsHtml}</div>
          </article>`;
      })
      .join("");
  }

  function stepCard(title, bodyHtml) {
    return `<div class="rounded-xl border border-white/10 bg-[#080c11]/55 p-4 text-xs leading-relaxed text-slate-300">
      <div class="mb-1.5 font-semibold text-white">${esc(title)}</div>
      <div>${bodyHtml}</div>
    </div>`;
  }

  function renderInstallGuides(release) {
    const assets = Array.isArray(release.assets) ? release.assets : [];
    const winExe = assets.find((a) => /setup\.exe$/i.test(a.name)) || assets.find((a) => /\.exe$/i.test(a.name));
    const winMsi = assets.find((a) => /\.msi$/i.test(a.name));
    const deb = assets.find((a) => /\.deb$/i.test(a.name));
    const appImg = assets.find((a) => /\.appimage$/i.test(a.name));
    const rpm = assets.find((a) => /\.rpm$/i.test(a.name));
    const dmg = assets.find((a) => /\.dmg$/i.test(a.name));

    const winHashCmd = winExe ? `Get-FileHash ".\\${winExe.name}" -Algorithm SHA256` : "";
    $("guide-windows").innerHTML = [
      stepCard(
        "1. Pick installer",
        winExe
          ? `Download <code>${esc(winExe.name)}</code>${winMsi ? ` or <code>${esc(winMsi.name)}</code>` : ""}.`
          : "No Windows installer attached for this release."
      ),
      stepCard(
        "2. SmartScreen prompt",
        `If Windows warns &ldquo;Windows protected your PC&rdquo; on an unsigned build, click <strong>More info</strong> &rarr; <strong>Run anyway</strong>.`
      ),
      stepCard(
        "3. Verify checksum (optional)",
        winHashCmd ? `Run in PowerShell:<code class="guide-code mt-2 block">${esc(winHashCmd)}</code>` : "Compare SHA-256 against the table below."
      ),
    ].join("");

    const debCmd = deb ? `sudo apt install ./${deb.name}` : "";
    const appImgCmd = appImg ? `chmod +x ${appImg.name} && ./${appImg.name}` : "";
    $("guide-linux").innerHTML = [
      stepCard(
        "1. Debian / Ubuntu / Mint",
        debCmd ? `Install the .deb package:<code class="guide-code mt-2 block">${esc(debCmd)}</code>` : "No .deb package attached for this release."
      ),
      stepCard(
        "2. AppImage (Portable)",
        appImgCmd ? `Make executable and launch:<code class="guide-code mt-2 block">${esc(appImgCmd)}</code>` : "No AppImage attached for this release."
      ),
      stepCard(
        "3. Fedora / RHEL",
        rpm ? `Install RPM:<code class="guide-code mt-2 block">sudo dnf install ./${esc(rpm.name)}</code>` : "Check the assets table below for Linux archives."
      ),
    ].join("");

    const macCheck = dmg ? `shasum -a 256 "${dmg.name}"` : "";
    $("guide-macos").innerHTML = [
      stepCard(
        "1. Choose architecture",
        dmg ? `Pick Apple Silicon (<code>aarch64</code>) or Intel (<code>x64</code>) <code>.dmg</code> from the macOS card.` : "No .dmg attached for this release."
      ),
      stepCard(
        "2. Unsigned app notice",
        "Right-click the app in Applications and choose <strong>Open</strong> if macOS Gatekeeper asks on first launch."
      ),
      stepCard(
        "3. Verify checksum (optional)",
        macCheck ? `Run in Terminal:<code class="guide-code mt-2 block">${esc(macCheck)}</code>` : "Compare SHA-256 against the table below."
      ),
    ].join("");

    activateGuideTab(state.detected.os);
  }

  function renderAssetsTable(release) {
    const assets = Array.isArray(release.assets) ? release.assets : [];
    const sourceRows = [];
    if (release.zipball_url) {
      sourceRows.push({ name: "Source code (zip)", url: release.zipball_url });
    }
    if (release.tarball_url) {
      sourceRows.push({ name: "Source code (tar.gz)", url: release.tarball_url });
    }

    const total = assets.length + sourceRows.length;
    $("allAssetsCount").textContent = `${total} ${total === 1 ? "item" : "items"}`;

    const osNames = { windows: "Windows", linux: "Linux", macos: "macOS", other: "Other" };

    const rowsHtml = [
      ...assets.map((asset) => {
        const info = classifyAsset(asset.name);
        const sha = parseSha256(asset.digest);
        return `
          <tr class="transition hover:bg-white/[0.03]">
            <td class="py-2.5 pr-4 font-mono text-[11px] text-slate-200 break-all">${esc(asset.name)}</td>
            <td class="py-2.5 pr-4 text-slate-400">${esc(osNames[info.os] || info.os)}</td>
            <td class="py-2.5 pr-4 font-mono text-[11px] text-slate-300 whitespace-nowrap">${esc(formatBytes(asset.size))}</td>
            <td class="py-2.5 pr-4 whitespace-nowrap">
              ${
                sha
                  ? `<button type="button" data-copy-sha="${esc(sha)}" class="inline-flex items-center gap-1 font-mono text-[10px] text-slate-400 hover:text-emerald-300" title="Click to copy full SHA-256">${esc(sha.slice(0, 12))}… ${ICONS.copy}</button>`
                  : `<span class="text-slate-600">—</span>`
              }
            </td>
            <td data-dl-row="${esc(asset.name)}" class="py-2.5 pr-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">${esc(formatNumber(asset.download_count))}</td>
            <td class="py-2.5 text-right whitespace-nowrap">
              <a href="${esc(safeUrl(asset.browser_download_url))}" class="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-brand/40 hover:bg-brand/15 hover:text-emerald-300">Download</a>
            </td>
          </tr>`;
      }),
      ...sourceRows.map(
        (src) => `
          <tr class="transition hover:bg-white/[0.03]">
            <td class="py-2.5 pr-4 font-mono text-[11px] text-slate-300">${esc(src.name)}</td>
            <td class="py-2.5 pr-4 text-slate-500">Source</td>
            <td class="py-2.5 pr-4 font-mono text-[11px] text-slate-500">—</td>
            <td class="py-2.5 pr-4 text-slate-600">—</td>
            <td class="py-2.5 pr-4 text-slate-600">—</td>
            <td class="py-2.5 text-right whitespace-nowrap">
              <a href="${esc(safeUrl(src.url))}" class="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-brand/40 hover:bg-brand/15 hover:text-emerald-300">Download</a>
            </td>
          </tr>`
      ),
    ].join("");

    $("assetsTableBody").innerHTML =
      rowsHtml || `<tr><td colspan="6" class="py-6 text-center text-slate-500">No files attached.</td></tr>`;
  }

  function renderSelectedRelease() {
    const release = state.releases.find((r) => r.tag_name === state.selectedTag) || state.releases[0];
    if (!release) return;
    state.selectedTag = release.tag_name;

    const isLatest = state.releases[0]?.tag_name === release.tag_name && !release.prerelease;
    const assets = Array.isArray(release.assets) ? release.assets : [];
    const totalDl = assets.reduce((sum, a) => sum + (Number(a.download_count) || 0), 0);
    const sourceCount = (release.zipball_url ? 1 : 0) + (release.tarball_url ? 1 : 0);

    $("heroVersionBadge").textContent = release.tag_name;
    $("heroVersionBadge").classList.remove("skeleton-text");

    const latestBadge = $("heroLatestBadge");
    if (release.prerelease) {
      latestBadge.textContent = "Pre-release";
      latestBadge.classList.remove("hidden");
    } else if (isLatest) {
      latestBadge.textContent = "Latest";
      latestBadge.classList.remove("hidden");
    } else {
      latestBadge.classList.add("hidden");
    }

    $("heroDateBadge").textContent = formatDate(release.published_at || release.created_at, "iso");

    const displayName = $("brandName").textContent || release.name || release.tag_name;
    $("heroTitle").textContent = `Download ${displayName}`;
    $("heroDesc").textContent =
      state.repoInfo?.description ||
      `Installers and release packages fetched directly from GitHub Releases for ${release.tag_name}.`;

    const rec = pickRecommendedAsset(assets, state.detected);
    const primaryBtn = $("primaryDownloadBtn");
    if (rec) {
      const info = classifyAsset(rec.name);
      const osLabel = { windows: "Windows", linux: "Linux", macos: "macOS", other: "your device" }[info.os];
      primaryBtn.href = safeUrl(rec.browser_download_url);
      primaryBtn.classList.remove("pointer-events-none", "opacity-70");
      $("primaryDownloadText").textContent = `Download for ${osLabel}`;
      $("primaryHint").textContent = `${rec.name} • ${formatBytes(rec.size)} • ${release.tag_name}`;
    } else {
      primaryBtn.href = safeUrl(release.html_url);
      primaryBtn.classList.remove("pointer-events-none", "opacity-70");
      $("primaryDownloadText").textContent = "Open Release Page";
      $("primaryHint").textContent = `No binary matched automatically for ${release.tag_name}.`;
    }

    $("ghReleaseBtn").href = safeUrl(release.html_url);

    $("statAssets").textContent = String(assets.length + sourceCount);
    const cachedSha = state.tagCommits[release.tag_name];
    const refFallback = /^[0-9a-f]{7,40}$/i.test(release.target_commitish || "")
      ? release.target_commitish.slice(0, 7)
      : release.target_commitish || release.tag_name;
    $("statRef").textContent = cachedSha || refFallback;
    $("statDate").textContent = formatDate(release.published_at || release.created_at);
    $("statDownloads").textContent = formatNumber(totalDl);

    const author = release.author?.login || "—";
    const pubLink = $("statPublisher");
    pubLink.textContent = author;
    pubLink.href = safeUrl(release.author?.html_url || (REPO ? `[https://github.com/$](https://github.com/$){REPO}/releases` : "#"));

    $("notesTitle").textContent = release.name || release.tag_name;
    $("notesSub").textContent = `Tag ${release.tag_name} • Released ${formatDate(release.published_at || release.created_at)}`;
    $("notesBody").innerHTML = renderMarkdown(release.body);

    renderReleaseSelector();
    renderPlatformCards(release);
    renderInstallGuides(release);
    renderAssetsTable(release);

    if (!cachedSha && !/^[0-9a-f]{7,40}$/i.test(release.target_commitish || "")) {
      resolveTagCommitSha(release.tag_name);
    }
  }

  async function resolveTagCommitSha(tag) {
    if (!REPO || !tag || state.tagCommits[tag]) return;
    try {
      const res = await fetch(`${API_BASE}/repos/${REPO}/commits/${encodeURIComponent(tag)}`, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.sha) {
        const shortSha = data.sha.slice(0, 7);
        state.tagCommits[tag] = shortSha;
        saveJson(COMMIT_CACHE_KEY, state.tagCommits);
        if (state.selectedTag === tag) $("statRef").textContent = shortSha;
      }
    } catch {
      // Optional enrichment; ignore silently
    }
  }

  function activateGuideTab(osKey) {
    const valid = ["windows", "linux", "macos"].includes(osKey) ? osKey : "windows";
    document.querySelectorAll(".guide-tab").forEach((btn) => {
      const active = btn.dataset.guide === valid;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".guide-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `guide-${valid}`);
    });
  }

  async function fetchReleases({ force = false } = {}) {
    if (!REPO) {
      showError("No repository configured. Pass ?repo=owner/name or set data-repo on <body>.");
      return;
    }
    if (state.loading) return;
    state.loading = true;
    $("refreshBtn").disabled = true;
    $("refreshIcon").classList.add("spin");

    const cached = loadJson(CACHE_KEY, null);

    try {
      const headers = { Accept: "application/vnd.github+json" };
      if (!force && cached?.etag) {
        headers["If-None-Match"] = cached.etag;
      }

      const reqs = [
        fetch(`${API_BASE}/repos/${REPO}/releases?per_page=100`, { headers }),
      ];

      // Fetch repo metadata once per cache cycle or on forced refresh
      if (force || !cached?.repoInfo) {
        const repoHeaders = { Accept: "application/vnd.github+json" };
        if (!force && cached?.repoEtag) repoHeaders["If-None-Match"] = cached.repoEtag;
        reqs.push(fetch(`${API_BASE}/repos/${REPO}`, { headers: repoHeaders }));
      }

      const [relRes, repoRes] = await Promise.all(reqs);

      let nextRepoInfo = cached?.repoInfo || null;
      let nextRepoEtag = cached?.repoEtag || null;
      if (repoRes && repoRes.ok) {
        nextRepoInfo = await repoRes.json();
        nextRepoEtag = repoRes.headers.get("ETag") || nextRepoEtag;
      }

      if (relRes.status === 304 && cached?.releases?.length) {
        state.releases = cached.releases;
        state.repoInfo = nextRepoInfo;
        saveJson(CACHE_KEY, {
          ...cached,
          repoInfo: nextRepoInfo,
          repoEtag: nextRepoEtag,
          fetchedAt: Date.now(),
        });
        hideError();
        setBanner(null, "");
        setSyncState("live", "Up to date");
        renderHeader();
        renderSelectedRelease();
        return;
      }

      if (!relRes.ok) {
        const resetTs = relRes.headers.get("X-RateLimit-Reset");
        const remaining = relRes.headers.get("X-RateLimit-Remaining");
        let detail = `GitHub API returned HTTP ${relRes.status}.`;
        if ((relRes.status === 403 || relRes.status === 429) && remaining === "0" && resetTs) {
          const resetTime = new Date(Number(resetTs) * 1000).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          });
          detail = `GitHub API rate limit reached. Resets around ${resetTime}.`;
        } else if (relRes.status === 404) {
          detail = `Repository "${REPO}" not found or has no public releases.`;
        }
        throw new Error(detail);
      }

      const rawReleases = await relRes.json();
      const published = (Array.isArray(rawReleases) ? rawReleases : []).filter((r) => !r.draft);

      if (!published.length) {
        throw new Error(`No published releases found in ${REPO}.`);
      }

      state.releases = published;
      state.repoInfo = nextRepoInfo;
      if (!state.selectedTag || !published.some((r) => r.tag_name === state.selectedTag)) {
        const hashTag = location.hash.replace(/^#/, "");
        state.selectedTag = published.some((r) => r.tag_name === hashTag)
          ? hashTag
          : published.find((r) => !r.prerelease)?.tag_name || published[0].tag_name;
      }

      saveJson(CACHE_KEY, {
        etag: relRes.headers.get("ETag") || null,
        repoEtag: nextRepoEtag,
        releases: published,
        repoInfo: nextRepoInfo,
        fetchedAt: Date.now(),
      });

      hideError();
      setBanner(null, "");
      setSyncState("live", "Live • GitHub");
      renderHeader();
      renderSelectedRelease();
      if (force) showToast("Synced with GitHub");
    } catch (err) {
      if (state.releases.length) {
        setSyncState("warn", "Cached (offline)");
        setBanner("warn", `${esc(err.message)} Showing your last synced GitHub data.`);
      } else {
        setSyncState("warn", "Sync failed");
        showError(err.message);
      }
    } finally {
      state.loading = false;
      $("refreshBtn").disabled = false;
      $("refreshIcon").classList.remove("spin");
    }
  }

  function showError(msg) {
    $("mainContent").classList.add("hidden");
    $("errorState").classList.remove("hidden");
    $("errorMessage").textContent = msg;
  }

  function hideError() {
    $("errorState").classList.add("hidden");
    $("mainContent").classList.remove("hidden");
  }

  function bindEvents() {
    $("releaseSelect").addEventListener("change", (e) => {
      state.selectedTag = e.target.value;
      history.replaceState(null, "", `#${encodeURIComponent(state.selectedTag)}`);
      renderSelectedRelease();
    });

    $("refreshBtn").addEventListener("click", () => fetchReleases({ force: true }));
    $("retryBtn").addEventListener("click", () => fetchReleases({ force: true }));

    $("copyNotesLinkBtn").addEventListener("click", () => {
      const rel = state.releases.find((r) => r.tag_name === state.selectedTag);
      if (rel?.html_url) copyText(rel.html_url, "Release link copied");
    });

    document.querySelectorAll(".guide-tab").forEach((btn) => {
      btn.addEventListener("click", () => activateGuideTab(btn.dataset.guide));
    });

    document.addEventListener("click", (e) => {
      const shaBtn = e.target.closest("[data-copy-sha]");
      if (shaBtn) {
        copyText(shaBtn.dataset.copySha, "SHA-256 copied");
      }
    });
  }

  async function init() {
    bindEvents();
    renderHeader();
    await detectClient();

    const cached = loadJson(CACHE_KEY, null);
    if (cached?.releases?.length) {
      state.releases = cached.releases;
      state.repoInfo = cached.repoInfo || null;
      const hashTag = location.hash.replace(/^#/, "");
      state.selectedTag = cached.releases.some((r) => r.tag_name === hashTag)
        ? hashTag
        : cached.releases.find((r) => !r.prerelease)?.tag_name || cached.releases[0].tag_name;
      setSyncState("cache", "Cached • Syncing…");
      renderHeader();
      renderSelectedRelease();

      const age = Date.now() - (cached.fetchedAt || 0);
      if (age > CACHE_TTL_MS) {
        fetchReleases({ force: false });
      } else {
        setSyncState("live", "Up to date");
      }
    } else {
      await fetchReleases({ force: false });
    }
  }

  const LIVE_POLL_MS = 30 * 1000;
  let liveTimer = null;
  let proxyAvailable = null;

  function bumpEl(el) {
    if (!el) return;
    el.classList.remove("dl-bump");
    void el.offsetWidth;
    el.classList.add("dl-bump");
  }

  function patchDownloadCounts(nextReleases) {
    const prevRel = state.releases.find((r) => r.tag_name === state.selectedTag);
    const nextRel = nextReleases.find((r) => r.tag_name === state.selectedTag);
    state.releases = nextReleases;

    const existing = loadJson(CACHE_KEY, {}) || {};
    saveJson(CACHE_KEY, {
      ...existing,
      releases: nextReleases,
      fetchedAt: Date.now(),
    });

    if (!nextRel) return;

    const prevMap = new Map();
    if (prevRel && Array.isArray(prevRel.assets)) {
      for (const a of prevRel.assets) prevMap.set(a.name, Number(a.download_count) || 0);
    }
    const prevTotal = prevRel && Array.isArray(prevRel.assets)
      ? prevRel.assets.reduce((sum, a) => sum + (Number(a.download_count) || 0), 0)
      : -1;

    const nextAssets = Array.isArray(nextRel.assets) ? nextRel.assets : [];
    const nextMap = new Map();
    let nextTotal = 0;
    for (const a of nextAssets) {
      const count = Number(a.download_count) || 0;
      nextMap.set(a.name, count);
      nextTotal += count;
    }

    const totalEl = $("statDownloads");
    if (totalEl) {
      totalEl.textContent = formatNumber(nextTotal);
      if (prevTotal >= 0 && nextTotal > prevTotal) bumpEl(totalEl);
    }

    document.querySelectorAll("[data-dl-card]").forEach((el) => {
      const name = el.dataset.dlCard;
      if (!nextMap.has(name)) return;
      const val = nextMap.get(name);
      el.textContent = formatNumber(val) + " dl";
      if (prevMap.has(name) && val > prevMap.get(name)) bumpEl(el);
    });

    document.querySelectorAll("[data-dl-row]").forEach((el) => {
      const name = el.dataset.dlRow;
      if (!nextMap.has(name)) return;
      const val = nextMap.get(name);
      el.textContent = formatNumber(val);
      if (prevMap.has(name) && val > prevMap.get(name)) bumpEl(el);
    });
  }

  async function pollLiveCounts() {
    if (document.hidden || state.loading || !REPO || proxyAvailable === false) return;
    if (REPO.toLowerCase() !== (document.body?.dataset?.repo || "").trim().toLowerCase()) return;

    try {
      const res = await fetch("/api/releases?repo=" + encodeURIComponent(REPO), {
        cache: "no-store",
      });
      if (res.status === 404) {
        // Running on a plain static server (e.g. python http.server) without Vercel Functions
        proxyAvailable = false;
        stopLivePolling();
        return;
      }
      if (!res.ok) return;

      proxyAvailable = true;
      const data = await res.json();
      const nextReleases = Array.isArray(data.releases) ? data.releases : [];
      if (!nextReleases.length) return;

      const hadEmpty = state.releases.length === 0;
      const prevTags = state.releases.map((r) => r.tag_name).join(",");
      const nextTags = nextReleases.map((r) => r.tag_name).join(",");

      if (hadEmpty || prevTags !== nextTags) {
        state.releases = nextReleases;
        if (!state.selectedTag || !nextReleases.some((r) => r.tag_name === state.selectedTag)) {
          const full = nextReleases.find((r) => !r.prerelease);
          state.selectedTag = full ? full.tag_name : nextReleases[0].tag_name;
        }
        const existing = loadJson(CACHE_KEY, {}) || {};
        saveJson(CACHE_KEY, { ...existing, releases: nextReleases, fetchedAt: Date.now() });
        hideError();
        setBanner(null, "");
        renderHeader();
        renderSelectedRelease();
      } else {
        patchDownloadCounts(nextReleases);
      }

      const t = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setSyncState("live", "Live • " + t);
    } catch {
      // Silent retry on next interval
    }
  }

  function stopLivePolling() {
    if (liveTimer) {
      clearInterval(liveTimer);
      liveTimer = null;
    }
  }

  function startLivePolling() {
    const isLocalStatic = ["localhost", "127.0.0.1", ""].includes(location.hostname);
    if (isLocalStatic) return;

    setTimeout(pollLiveCounts, 2500);
    if (!liveTimer) {
      liveTimer = setInterval(pollLiveCounts, LIVE_POLL_MS);
    }
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) pollLiveCounts();
    });
  }

  init();
  startLivePolling();
})();
