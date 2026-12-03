import crypto from 'node:crypto';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import {
  ADMIN_COOKIE_NAME,
  buildAdminSessionCookie,
  buildClearAdminCookie,
  clearFailedAttempts,
  getClientIp,
  getSessionSecret,
  isRateLimited,
  isUploadRateLimited,
  parseCookies,
  recordFailedAttempt,
  safeCompare,
  signAdminToken,
  verifyAdminToken,
} from './api/_authUtils.js';

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 64 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function securityHeadersPlugin() {
  return {
    name: 'security-headers-middleware',
    configureServer(server) {
      server.middlewares.use((_req, res, next) => {
        res.setHeader('X-Frame-Options', 'DENY');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
        res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
        next();
      });
    },
  };
}

function imagekitAuthPlugin() {
  return {
    name: 'imagekit-auth-middleware',
    configureServer(server) {
      server.middlewares.use('/api/imagekit-auth', (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        const ip = getClientIp(req);
        if (isUploadRateLimited(ip)) {
          res.statusCode = 429;
          res.end(JSON.stringify({ error: 'Too many upload requests. Please wait a few minutes.' }));
          return;
        }

        const env = loadEnv(server.config.mode, process.cwd(), '');
        const privateKey = env.IMAGEKIT_PRIVATE_KEY;

        if (!privateKey || privateKey.includes('your_')) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: 'IMAGEKIT_PRIVATE_KEY missing in .env' }));
          return;
        }

        const token = crypto.randomUUID();
        const expire = Math.floor(Date.now() / 1000) + 1800;
        const signature = crypto
          .createHmac('sha1', privateKey)
          .update(token + expire)
          .digest('hex');

        res.end(JSON.stringify({ token, expire, signature }));
      });
    },
  };
}

function adminAuthPlugin() {
  return {
    name: 'admin-auth-middleware',
    configureServer(server) {
      server.middlewares.use('/api/admin-login', async (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        const ip = getClientIp(req);
        if (isRateLimited(ip)) {
          res.statusCode = 429;
          res.end(JSON.stringify({ error: 'Too many failed login attempts. Please wait 15 minutes.' }));
          return;
        }

        const env = loadEnv(server.config.mode, process.cwd(), '');
        const expectedEmail = (env.ADMIN_EMAIL || '').trim().toLowerCase();
        const expectedPassword = env.ADMIN_PASSWORD || '';

        if (!expectedEmail || !expectedPassword) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: 'ADMIN_EMAIL / ADMIN_PASSWORD not configured in .env' }));
          return;
        }

        try {
          const body = await readJsonBody(req);
          const inputEmail = String(body.email || '').trim().toLowerCase();
          const inputPassword = String(body.password || '');

          if (safeCompare(inputEmail, expectedEmail) && safeCompare(inputPassword, expectedPassword)) {
            clearFailedAttempts(ip);
            const adminEmail = env.ADMIN_EMAIL.trim();
            const token = signAdminToken(adminEmail, getSessionSecret(env));
            res.setHeader('Set-Cookie', buildAdminSessionCookie(token, false));
            res.statusCode = 200;
            res.end(JSON.stringify({ ok: true, email: adminEmail }));
          } else {
            recordFailedAttempt(ip);
            res.statusCode = 401;
            res.end(JSON.stringify({ error: 'Invalid email or password.' }));
          }
        } catch {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Invalid request payload.' }));
        }
      });

      server.middlewares.use('/api/admin-session', (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        if (req.method !== 'GET') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }
        const env = loadEnv(server.config.mode, process.cwd(), '');
        const cookies = parseCookies(req.headers?.cookie);
        const payload = verifyAdminToken(cookies[ADMIN_COOKIE_NAME], getSessionSecret(env));
        if (!payload) {
          res.statusCode = 401;
          res.end(JSON.stringify({ authenticated: false }));
          return;
        }
        res.statusCode = 200;
        res.end(JSON.stringify({ authenticated: true, email: payload.email, exp: payload.exp }));
      });

      server.middlewares.use('/api/admin-logout', (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }
        res.setHeader('Set-Cookie', buildClearAdminCookie(false));
        res.statusCode = 200;
        res.end(JSON.stringify({ ok: true }));
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), securityHeadersPlugin(), imagekitAuthPlugin(), adminAuthPlugin()],
});
