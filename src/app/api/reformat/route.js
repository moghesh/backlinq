export async function POST(req) {
  try {
    const { name, description } = await req.json();

    if (!description) {
      return new Response(JSON.stringify({ error: 'Description is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Simulate LLM reasoning and processing delay
    await new Promise((resolve) => setTimeout(resolve, 600));

    // Generate smart mock variations of different lengths based on input
    const cleanDesc = description.trim();
    const appName = name || 'The Tool';

    // 60 chars tagline
    let tagline = `${appName} - Automated AI tools directory submission made simple.`;
    if (cleanDesc.length < 60) {
      tagline = cleanDesc;
    } else {
      tagline = cleanDesc.substring(0, 57) + '...';
    }

    // 250 chars short description
    let shortDesc = `${appName} is an AI-powered SaaS designed to automate marketing directory submissions. Submit your product to over 130 high-DR platform directories, secure backlinks, and scale organic traffic within hours instead of manual grinding.`;
    if (cleanDesc.length > 30) {
      const sentences = cleanDesc.split(/[.!?]+/);
      let combined = sentences[0] + '.';
      if (sentences[1] && (combined + ' ' + sentences[1]).length < 240) {
        combined += ' ' + sentences[1] + '.';
      }
      shortDesc = combined.substring(0, 247) + '...';
    }

    // 500 chars medium description
    let mediumDesc = `${appName} leverages advanced automation to eliminate the repetitive labor of directory submissions. Perfect for indie hackers and AI startup founders, it programmatically handles forms, optimizes marketing copy with custom prompts, bypasses simple CAPTCHAs, and generates spreadsheet proof-of-work sheets. Increase your DR and organic search traffic index overnight with a secure, pay-first layout.`;
    if (cleanDesc.length > 100) {
      mediumDesc = cleanDesc.substring(0, 497) + '...';
    }

    // 1000 chars deep pitch
    let deepPitch = cleanDesc;
    if (deepPitch.length > 1000) {
      deepPitch = deepPitch.substring(0, 997) + '...';
    }

    const responseData = {
      success: true,
      variations: {
        tagline: tagline,
        short: shortDesc,
        medium: mediumDesc,
        deep: deepPitch,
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
