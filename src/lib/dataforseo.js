const DATAFORSEO_ENDPOINT = 'https://api.dataforseo.com/v3/backlinks/summary/live';

export function dataForSeoAuth() {
  if (!process.env.DATAFORSEO_LOGIN || !process.env.DATAFORSEO_PASSWORD) return null;
  return Buffer.from(`${process.env.DATAFORSEO_LOGIN}:${process.env.DATAFORSEO_PASSWORD}`).toString('base64');
}

export async function fetchLiveBacklinkCount(target, auth) {
  const res = await fetch(DATAFORSEO_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify([{
      target,
      backlinks_status_type: 'live',
    }]),
  });

  const json = await res.json();
  if (!res.ok || json.status_code !== 20000) {
    throw new Error(json.status_message || `DataForSEO request failed for ${target}`);
  }

  const result = json.tasks?.[0]?.result?.[0];
  return result?.backlinks ?? 0;
}
