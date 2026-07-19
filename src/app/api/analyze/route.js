import { dataForSeoAuth, fetchLiveBacklinkCount } from '@/lib/dataforseo';
import { scrapeSiteMeta } from '@/lib/scrapeMeta';
import { supabaseServer } from '@/lib/supabase/server';

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24h before a domain is re-scanned

export async function POST(req) {
  try {
    const { url } = await req.json();

    if (!url) {
      return new Response(JSON.stringify({ error: 'URL is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const fullUrl = url.startsWith('http') ? url : `https://${url}`;

    let hostname = 'yourproject';
    try {
      hostname = new URL(fullUrl).hostname.replace('www.', '');
    } catch {
      hostname = url.replace(/[^a-zA-Z0-9]/g, '');
    }

    const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ? supabaseServer() : null;

    if (supabase) {
      const { data: cached, error: cacheReadError } = await supabase
        .from('domain_scans')
        .select('*')
        .eq('hostname', hostname)
        .maybeSingle();
      if (cacheReadError) console.error('domain_scans lookup failed:', cacheReadError.message);

      if (cached && Date.now() - new Date(cached.scanned_at).getTime() < CACHE_TTL_MS) {
        return new Response(JSON.stringify({
          success: true,
          url: fullUrl,
          meta: {
            name: cached.name,
            tagline: cached.tagline,
            description: cached.description || '',
            descriptionFound: cached.description_found,
            logoUrl: cached.logo_url,
            logoFallbackUrl: cached.logo_fallback_url,
            backlinkCount: cached.backlink_count,
          },
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    const fallbackName = hostname
      .split('.')[0]
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());

    const [scraped, backlinkCount] = await Promise.all([
      scrapeSiteMeta(fullUrl),
      (async () => {
        const auth = dataForSeoAuth();
        if (!auth) return null;
        try {
          return await fetchLiveBacklinkCount(hostname, auth);
        } catch {
          return null;
        }
      })(),
    ]);

    // Split "Name - Tagline" / "Name | Tagline" style titles apart, if present.
    let name = fallbackName;
    let tagline = '';
    if (scraped.title) {
      const parts = scraped.title.split(/\s[-|—]\s/);
      if (parts.length > 1) {
        name = parts[0].trim();
        tagline = parts.slice(1).join(' - ').trim();
      } else {
        tagline = scraped.title.trim();
      }
    }

    // Real favicon by default (the site's actual icon), upgraded to their
    // og:image if they have one — that's usually higher-res when present.
    let logoUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=128`;
    if (scraped.image) {
      try {
        logoUrl = new URL(scraped.image, fullUrl).href;
      } catch {
        // keep favicon fallback
      }
    }

    const logoFallbackUrl = `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(hostname)}`;

    if (supabase) {
      const { error: cacheWriteError } = await supabase.from('domain_scans').upsert({
        hostname,
        name,
        tagline,
        description: scraped.description || '',
        description_found: Boolean(scraped.description),
        logo_url: logoUrl,
        logo_fallback_url: logoFallbackUrl,
        backlink_count: backlinkCount,
        scanned_at: new Date().toISOString(),
      }, { onConflict: 'hostname' });
      if (cacheWriteError) console.error('domain_scans upsert failed:', cacheWriteError.message);
    }

    const responseData = {
      success: true,
      url: fullUrl,
      meta: {
        name,
        tagline,
        description: scraped.description || '',
        descriptionFound: Boolean(scraped.description),
        logoUrl,
        logoFallbackUrl,
        backlinkCount,
      },
    };

    return new Response(JSON.stringify(responseData), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
