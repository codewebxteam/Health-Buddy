import crypto from 'node:crypto';
import { getClientIp, isUploadRateLimited } from './_authUtils.js';

/**
 * Serverless API handler (Vercel / Netlify / Node) for ImageKit signed uploads.
 * Keeps IMAGEKIT_PRIVATE_KEY strictly on the server and enforces per-IP rate limiting.
 */
export default function handler(req, res) {
  const ip = getClientIp(req);
  if (isUploadRateLimited(ip)) {
    res.status(429).json({ error: 'Too many upload requests. Please wait a few minutes.' });
    return;
  }

  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!privateKey) {
    res.status(500).json({ error: 'IMAGEKIT_PRIVATE_KEY not configured on server' });
    return;
  }

  const token = crypto.randomUUID();
  const expire = Math.floor(Date.now() / 1000) + 1800;
  const signature = crypto
    .createHmac('sha1', privateKey)
    .update(token + expire)
    .digest('hex');

  res.status(200).json({ token, expire, signature });
}
