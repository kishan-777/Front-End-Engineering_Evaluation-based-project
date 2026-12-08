// Cross-Device User Data & Feed Sync API
// Supports Vercel KV / Upstash Redis if configured, with warm-instance in-memory fallback.

const memoryStore = (globalThis.__phewTubeSyncStore ||= new Map());

function getKvConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

async function kvGet(key) {
  const kv = getKvConfig();
  if (!kv) return memoryStore.get(key) || null;
  const r = await fetch(`${kv.url}/get/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${kv.token}` },
  });
  if (!r.ok) return null;
  const data = await r.json();
  if (!data?.result) return null;
  return typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
}

async function kvSet(key, value) {
  const kv = getKvConfig();
  if (!kv) {
    memoryStore.set(key, value);
    return true;
  }
  const r = await fetch(`${kv.url}/set/${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kv.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(value),
  });
  return r.ok;
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const email = String(req.query?.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ ok: false, error: 'Missing email' });
    }
    try {
      const payload = await kvGet(`phew_user:${email}`);
      return res.status(200).json({ ok: true, data: payload, persistent: Boolean(getKvConfig()) });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  }

  if (req.method === 'POST') {
    const { email, data } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !data || typeof data !== 'object') {
      return res.status(400).json({ ok: false, error: 'Invalid sync payload' });
    }
    try {
      const record = { ...data, updatedAt: data.updatedAt || Date.now() };
      await kvSet(`phew_user:${cleanEmail}`, record);
      return res.status(200).json({ ok: true, updatedAt: record.updatedAt, persistent: Boolean(getKvConfig()) });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  }

  return res.status(405).json({ ok: false, error: 'Method not allowed' });
}
