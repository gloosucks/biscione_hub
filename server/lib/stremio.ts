// server/lib/stremio.ts

// Helper to fetch data from Stremio addons
// Supports standard Stremio protocol

export async function fetchFromAddon(baseUrl: string, resource: string, type: string, id: string, extra?: string) {
  // Construct URL
  // Protocol: baseUrl/resource/type/id/extra.json

  // Clean trailing slash from baseUrl
  const cleanBase = baseUrl.replace(/\/$/, "");

  // If baseUrl points to manifest.json, remove it
  const rootUrl = cleanBase.replace("/manifest.json", "");

  let url = `${rootUrl}/${resource}/${type}/${id}`;
  if (extra) {
    url += `/${extra}`;
  }
  url += ".json";

  console.log(`Fetching Stremio Addon: ${url}`);

  try {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 10000); // 10s timeout

    const res = await fetch(url, { 
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'application/json',
        'Origin': 'https://app.strem.io',
        'Referer': 'https://app.strem.io/'
      }
    });
    clearTimeout(id);

    if (!res.ok) {
      throw new Error(`Addon fetch failed: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Stremio fetch error:", err);
    throw err;
  }
}

export const DEFAULT_ADDON = "https://thepiratebay-plus.strem.fun/manifest.json";
