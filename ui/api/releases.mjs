const DEFAULT_REPO = process.env.GITHUB_REPO || "josiahdev1/nexusmc-panel";

export async function GET(request) {
  const url = new URL(request.url);
  const requestedRepo = (url.searchParams.get("repo") || DEFAULT_REPO).trim();

  // Lock proxy to your configured repo so strangers cannot burn your token quota
  if (requestedRepo.toLowerCase() !== DEFAULT_REPO.toLowerCase()) {
    return Response.json(
      { error: "Repository not allowed on this proxy." },
      { status: 403 }
    );
  }

  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "nexusmc-release-portal",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = "Bearer " + process.env.GITHUB_TOKEN;
  }

  const upstream = "https://api.github.com/repos/" + DEFAULT_REPO + "/releases?per_page=100";

  try {
    const res = await fetch(upstream, { headers });
    if (!res.ok) {
      return Response.json(
        {
          error: "GitHub API returned HTTP " + res.status,
          remaining: res.headers.get("X-RateLimit-Remaining"),
          reset: res.headers.get("X-RateLimit-Reset"),
        },
        { status: res.status === 404 ? 404 : 502 }
      );
    }

    const raw = await res.json();
    const releases = (Array.isArray(raw) ? raw : [])
      .filter((r) => !r.draft)
      .map((r) => ({
        tag_name: r.tag_name,
        name: r.name,
        body: r.body,
        prerelease: r.prerelease,
        draft: r.draft,
        html_url: r.html_url,
        zipball_url: r.zipball_url,
        tarball_url: r.tarball_url,
        target_commitish: r.target_commitish,
        published_at: r.published_at,
        created_at: r.created_at,
        author: r.author
          ? { login: r.author.login, html_url: r.author.html_url }
          : null,
        assets: (Array.isArray(r.assets) ? r.assets : []).map((a) => ({
          id: a.id,
          name: a.name,
          size: a.size,
          digest: a.digest || null,
          download_count: typeof a.download_count === "number" ? a.download_count : 0,
          browser_download_url: a.browser_download_url,
        })),
      }));

    return Response.json(
      { releases, synced_at: Date.now() },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, max-age=0, s-maxage=15, stale-while-revalidate=45, stale-if-error=300",
        },
      }
    );
  } catch (err) {
    return Response.json(
      { error: (err && err.message) ? err.message : "Failed to reach GitHub API." },
      { status: 502 }
    );
  }
}
