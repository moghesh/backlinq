function extractTag(html, regex) {
  const match = html.match(regex);
  return match ? match[1].trim().replace(/\s+/g, ' ') : null;
}

function decodeEntities(str) {
  if (!str) return str;
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

// Fetches a page server-side and pulls real title/description/og:image out of
// its HTML. Returns nulls for anything not found — callers decide the fallback.
export async function scrapeSiteMeta(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; BackLinqBot/1.0; +https://backlinq.com)',
      },
      redirect: 'follow',
    });
    if (!res.ok) return { title: null, description: null, image: null };

    const html = await res.text();

    const ogTitle = extractTag(html, /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']*)["']/i);
    const title = extractTag(html, /<title[^>]*>([^<]*)<\/title>/i);
    const ogDescription = extractTag(html, /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["']/i);
    const metaDescription = extractTag(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i);
    const ogImage = extractTag(html, /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']*)["']/i);

    return {
      title: decodeEntities(ogTitle || title),
      description: decodeEntities(ogDescription || metaDescription),
      image: ogImage,
    };
  } catch {
    return { title: null, description: null, image: null };
  } finally {
    clearTimeout(timeout);
  }
}
