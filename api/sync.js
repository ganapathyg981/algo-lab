/* The whole backend: one Vercel function over Upstash Redis. Accounts, sessions and one JSON record per person.
 *
 *   POST /api/sync  body { action: 'signup' | 'login', name, password }  -> { token }
 *   POST /api/sync  body { action: 'logout' }, headers x-user, x-token    -> { ok: true }
 *   GET  /api/sync  headers x-user, x-token                               -> { data: <record or null> }
 *   PUT  /api/sync  headers x-user, x-token, body { data: <record> }      -> { ok: true }
 *
 * Passwords are never stored: only a salted scrypt hash is. Signing in hands back a random token that the
 * browser keeps; the store holds only the token's SHA-256. The store's address and key come from the
 * environment variables the Upstash integration adds to the Vercel project; they never reach the browser. */
const crypto = require('crypto');
const NAME = /^[a-z0-9][a-z0-9_.-]{1,19}$/;
const MAX_BYTES = 200000, MIN_PASS = 6, MAX_PASS = 100;
const SESSION_SECONDS = 180 * 86400, TRIES = 10, TRIES_SECONDS = 600;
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

const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const hash = (password, salt) => new Promise((ok, no) =>
  crypto.scrypt(password, salt, 32, (e, key) => (e ? no(e) : ok(key.toString('hex')))));
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

async function newSession(name) {
  const token = crypto.randomBytes(32).toString('hex');
  await redis(['SET', 'algolab:session:' + sha(token), name, 'EX', SESSION_SECONDS]);
  return token;
}

async function account(req, res, body) {
  const name = String(body.name || '').toLowerCase(), password = body.password;
  if (!NAME.test(name)) return res.status(400).json({ error: 'Use 2 to 20 letters, digits, dots, dashes or underscores for the username.' });
  if (typeof password !== 'string' || password.length < MIN_PASS || password.length > MAX_PASS)
    return res.status(400).json({ error: `The password must be ${MIN_PASS} to ${MAX_PASS} characters.` });
  const key = 'algolab:auth:' + name;

  if (body.action === 'signup') {
    const salt = crypto.randomBytes(16).toString('hex');
    const made = await redis(['SET', key, JSON.stringify({ salt, hash: await hash(password, salt) }), 'NX']);
    if (!made) return res.status(409).json({ error: 'That username is taken. Sign in instead, or pick another.' });
    return res.status(200).json({ token: await newSession(name) });
  }

  /* login: a few wrong guesses in a row lock the name for ten minutes */
  const tries = 'algolab:tries:' + name;
  if (+(await redis(['GET', tries])) >= TRIES) return res.status(429).json({ error: 'Too many wrong tries. Wait ten minutes and try again.' });
  const saved = await redis(['GET', key]);
  const a = saved ? JSON.parse(saved) : null;
  if (!a || !same(await hash(password, a.salt), a.hash)) {
    await redis(['INCR', tries]);
    await redis(['EXPIRE', tries, TRIES_SECONDS]);
    return res.status(401).json({ error: a ? 'Wrong password.' : 'No account with that username. Create one first.' });
  }
  await redis(['DEL', tries]);
  return res.status(200).json({ token: await newSession(name) });
}

module.exports = async (req, res) => {
  res.setHeader('cache-control', 'no-store');
  if (!STORE || !TOKEN) return res.status(501).json({ error: 'The sync store is not set up for this deployment.' });
  try {
    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
    if (req.method === 'POST' && body && (body.action === 'signup' || body.action === 'login')) return await account(req, res, body);

    /* everything else needs a signed-in session */
    const name = String(req.headers['x-user'] || '').toLowerCase(), token = String(req.headers['x-token'] || '');
    if (!NAME.test(name)) return res.status(400).json({ error: 'Bad username.' });
    const session = 'algolab:session:' + sha(token);
    if (!token || (await redis(['GET', session])) !== name) return res.status(401).json({ error: 'Please sign in again.' });

    const key = 'algolab:user:' + name;
    if (req.method === 'GET') {
      const saved = await redis(['GET', key]);
      return res.status(200).json({ data: saved ? JSON.parse(saved) : null });
    }
    if (req.method === 'PUT') {
      const data = body && body.data;
      if (!data || typeof data !== 'object' || Array.isArray(data)) return res.status(400).json({ error: 'Body must be { data: {...} }.' });
      const text = JSON.stringify(data);
      if (text.length > MAX_BYTES) return res.status(413).json({ error: 'Record is too large.' });
      await redis(['SET', key, text]);
      return res.status(200).json({ ok: true });
    }
    if (req.method === 'POST' && body && body.action === 'logout') {
      await redis(['DEL', session]);
      return res.status(200).json({ ok: true });
    }
    res.setHeader('allow', 'GET, PUT, POST');
    return res.status(405).json({ error: 'Use GET, PUT or POST.' });
  } catch (e) {
    return res.status(502).json({ error: 'Could not reach the sync store.' });
  }
};
