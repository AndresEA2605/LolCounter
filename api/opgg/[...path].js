const ALLOWED_LANES = new Set(['top', 'jungle', 'mid', 'adc', 'support']);
const REQUEST_TIMEOUT_MS = 12_000;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).send('Method not allowed');
  }

  const parts = Array.isArray(req.query.path) ? req.query.path : [];
  const [kind, subject, lane, ...extra] = parts;
  let target;
  if (kind === 'tier' && extra.length === 0 && parts.length === 2) {
    const positions = new Set([...ALLOWED_LANES, 'all']);
    if (!positions.has(subject)) return res.status(400).send('Invalid OP.GG request');
    target = new URL('https://op.gg/lol/champions');
    target.search = new URLSearchParams({
      ...(subject === 'all' ? {} : { position: subject }),
      region: 'global',
      tier: 'emerald_plus',
      type: 'ranked',
    }).toString();
  } else {
    if (
      extra.length > 0 ||
      !['counters', 'build'].includes(kind) ||
      !/^[a-z0-9]+$/.test(subject ?? '') ||
      !ALLOWED_LANES.has(lane)
    ) {
      return res.status(400).send('Invalid OP.GG request');
    }
    target = new URL(`https://op.gg/lol/champions/${subject}/${kind}/${lane}`);
    target.search = new URLSearchParams({
      region: 'global',
      type: 'ranked',
      tier: 'emerald_plus',
    }).toString();
  }

  try {
    const response = await fetch(target, {
      headers: {
        accept: 'text/html',
        'accept-language': 'en-US,en;q=0.9',
        'user-agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    const html = await response.text();

    res.setHeader('content-type', 'text/html; charset=utf-8');
    res.setHeader(
      'cache-control',
      response.ok
        ? 'public, s-maxage=900, stale-while-revalidate=3600'
        : 'no-store',
    );
    return res.status(response.status).send(html);
  } catch (error) {
    const timedOut = error?.name === 'TimeoutError' || error?.name === 'AbortError';
    return res
      .status(timedOut ? 504 : 502)
      .send(timedOut ? 'OP.GG request timed out' : 'OP.GG unavailable');
  }
}
