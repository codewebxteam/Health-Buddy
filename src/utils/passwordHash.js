/**
 * Browser-native PBKDF2-SHA256 password hashing & verification using Web Crypto API.
 * Format: pbkdf2$<iterations>$<saltHex>$<hashHex>
 */

const ITERATIONS = 100000;
const HASH_PREFIX = 'pbkdf2$';

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function fromHex(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function isPasswordHashed(stored) {
  return typeof stored === 'string' && stored.startsWith(HASH_PREFIX);
}

async function derivePbkdf2Hex(password, saltBytes, iterations) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return toHex(derived);
}

export async function hashPassword(plainPassword) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hashHex = await derivePbkdf2Hex(String(plainPassword), salt, ITERATIONS);
  return `${HASH_PREFIX}${ITERATIONS}$${toHex(salt)}$${hashHex}`;
}

export async function verifyPassword(plainPassword, storedPassword) {
  if (!plainPassword || !storedPassword) return false;
  if (!isPasswordHashed(storedPassword)) {
    return constantTimeEqual(String(plainPassword), String(storedPassword));
  }

  const parts = storedPassword.split('$');
  if (parts.length !== 4) return false;
  const iterations = Number(parts[1]);
  const saltHex = parts[2];
  const expectedHex = parts[3];
  if (!iterations || !saltHex || !expectedHex) return false;

  const derivedHex = await derivePbkdf2Hex(
    String(plainPassword),
    fromHex(saltHex),
    iterations
  );
  return constantTimeEqual(derivedHex, expectedHex);
}
