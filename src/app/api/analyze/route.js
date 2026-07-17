export async function POST(req) {
  try {
    const { url } = await req.json();

    if (!url) {
      return new Response(JSON.stringify({ error: 'URL is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Simulate network delay for web scraping
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Extract domain name for mock data
    let hostname = 'yourproject';
    try {
      const parsedUrl = new URL(url.startsWith('http') ? url : `https://${url}`);
      hostname = parsedUrl.hostname.replace('www.', '');
    } catch {
      // Use fallback
      hostname = url.replace(/[^a-zA-Z0-9]/g, '');
    }

    const name = hostname
      .split('.')[0]
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());

    const responseData = {
      success: true,
      url: url.startsWith('http') ? url : `https://${url}`,
      meta: {
        name: name,
        tagline: `The intelligent AI-powered copilot for ${name}`,
        description: `Optimize your workflow with ${name}, a state-of-the-art solution designed to automate manual tasks, enhance content creation, and scale operations seamlessly using advanced artificial intelligence.`,
        keywords: `ai, automation, productivity, saas, workflow, ${name.toLowerCase()}`,
        logoUrl: `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(hostname)}`,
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
