import { buildClearAdminCookie } from './_authUtils.js';

/**
 * Clears the server-signed HttpOnly admin session cookie.
 */
export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const isHttps = req.headers?.['x-forwarded-proto'] === 'https';
  res.setHeader('Set-Cookie', buildClearAdminCookie(isHttps));
  res.status(200).json({ ok: true });
}
