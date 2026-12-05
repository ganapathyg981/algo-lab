/* The whole backend: one Vercel function that keeps one JSON record per username in Upstash Redis.
 *
 *   GET /api/sync   headers x-user, x-pass          -> { data: <record or null> }
 *   PUT /api/sync   headers x-user, x-pass, body { data: <record> }   -> { ok: true }
 *
 * The password is always pass@<username>, the same rule the page uses, so this is a convenience for a
 * group of friends and not real security. The store's address and token come from the environment
 * variables the Upstash integration adds to the Vercel project; they never reach the browser. */
const NAME = /^[a-z0-9][a-z0-9_.-]{1,19}$/;
const MAX_BYTES = 200000;
const STORE = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(command) {
  const r = await fetch(STORE, {
    method: 'POST',
    headers: { authorization: 'Bearer ' + TOKEN, 'content-type': 'application/json' },
    body: JSON.stringify(command),
  });
  if (!r.ok) throw new Error('store answered ' + r.status);
  return (await r.json()).result;
}

module.exports = async (req, res) => {
  res.setHeader('cache-control', 'no-store');
  if (!STORE || !TOKEN) return res.status(501).json({ error: 'The sync store is not set up for this deployment.' });
  const name = String(req.headers['x-user'] || '').toLowerCase();
  if (!NAME.test(name)) return res.status(400).json({ error: 'Bad username.' });
  if (req.headers['x-pass'] !== 'pass@' + name) return res.status(401).json({ error: 'Wrong password.' });
  const key = 'algolab:user:' + name;
  try {
    if (req.method === 'GET') {
      const saved = await redis(['GET', key]);
      return res.status(200).json({ data: saved ? JSON.parse(saved) : null });
    }
    if (req.method === 'PUT') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const data = body && body.data;
      if (!data || typeof data !== 'object' || Array.isArray(data)) return res.status(400).json({ error: 'Body must be { data: {...} }.' });
      const text = JSON.stringify(data);
      if (text.length > MAX_BYTES) return res.status(413).json({ error: 'Record is too large.' });
      await redis(['SET', key, text]);
      return res.status(200).json({ ok: true });
    }
    res.setHeader('allow', 'GET, PUT');
    return res.status(405).json({ error: 'Use GET or PUT.' });
  } catch (e) {
    return res.status(502).json({ error: 'Could not reach the sync store.' });
  }
};
