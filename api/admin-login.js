import {
  buildAdminSessionCookie,
  clearFailedAttempts,
  getClientIp,
  getSessionSecret,
  isRateLimited,
  recordFailedAttempt,
  safeCompare,
  signAdminToken,
} from './_authUtils.js';

/**
 * Serverless API handler for Admin login verification.
 * Verifies against .env credentials and sets a signed HttpOnly cookie.
 */
export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    res.status(429).json({ error: 'Too many failed login attempts. Please wait 15 minutes.' });
    return;
  }

  const expectedEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const expectedPassword = process.env.ADMIN_PASSWORD || '';

  if (!expectedEmail || !expectedPassword) {
    res.status(500).json({ error: 'ADMIN_EMAIL / ADMIN_PASSWORD not configured on server' });
    return;
  }

  let body = {};
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  } catch {
    res.status(400).json({ error: 'Invalid JSON payload.' });
    return;
  }

  const inputEmail = String(body.email || '').trim().toLowerCase();
  const inputPassword = String(body.password || '');

  if (safeCompare(inputEmail, expectedEmail) && safeCompare(inputPassword, expectedPassword)) {
    clearFailedAttempts(ip);
    const adminEmail = process.env.ADMIN_EMAIL.trim();
    const secret = getSessionSecret(process.env);
    const token = signAdminToken(adminEmail, secret);
    const isHttps = req.headers?.['x-forwarded-proto'] === 'https';

    res.setHeader('Set-Cookie', buildAdminSessionCookie(token, isHttps));
    res.status(200).json({ ok: true, email: adminEmail });
  } else {
    recordFailedAttempt(ip);
    res.status(401).json({ error: 'Invalid email or password.' });
  }
}
