import {
  ADMIN_COOKIE_NAME,
  getSessionSecret,
  parseCookies,
  verifyAdminToken,
} from './_authUtils.js';

/**
 * Verifies the server-signed HttpOnly admin session cookie.
 */
export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const cookies = parseCookies(req.headers?.cookie);
  const token = cookies[ADMIN_COOKIE_NAME];
  const secret = getSessionSecret(process.env);
  const payload = verifyAdminToken(token, secret);

  if (!payload) {
    res.status(401).json({ authenticated: false });
    return;
  }

  res.status(200).json({
    authenticated: true,
    email: payload.email,
    exp: payload.exp,
  });
}
