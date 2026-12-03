/**
 * Shared Firebase-backed store for Prescriptions, Staff Accounts, and Payment QR Settings.
 * Zero localStorage data persistence and zero hardcoded seed arrays.
 */

import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../firebase/firebaseConfig';
import {
  clearSensitiveMemory,
  fetchCollectionOnce,
  getCachedCollection,
  getCachedSettings,
  setCachedCollection,
  setCachedSettings,
  syncDocToFirestore,
  syncListToCollection,
  upsertCollectionItem,
} from './firebaseBackend';

export const STAFF_SESSION_KEY = 'hb_staff_auth';
export const ADMIN_SESSION_KEY = 'hb_admin_auth';
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000; // 8 hours

export function getPrescriptions() {
  return getCachedCollection('prescriptions');
}

export function savePrescriptions(list) {
  const next = Array.isArray(list) ? list : [];
  setCachedCollection('prescriptions', next);
  window.dispatchEvent(new Event('prescriptions_updated'));
  window.dispatchEvent(new Event('prescription_submitted'));
  syncListToCollection('prescriptions', next);
}

export async function addPrescription(item) {
  const existing = getCachedCollection('prescriptions');
  const withTimestamp = { createdAtMs: Date.now(), ...item };
  const next = [withTimestamp, ...existing.filter((p) => p.id !== item.id)];
  setCachedCollection('prescriptions', next);
  window.dispatchEvent(new Event('prescriptions_updated'));
  window.dispatchEvent(new Event('prescription_submitted'));
  await upsertCollectionItem('prescriptions', withTimestamp.id, withTimestamp);
  return withTimestamp;
}

export function getStaffList() {
  return getCachedCollection('staff_accounts');
}

export async function fetchStaffListFromCloud() {
  const list = await fetchCollectionOnce('staff_accounts');
  window.dispatchEvent(new Event('staff_updated'));
  return list;
}

export function saveStaffList(list) {
  const next = Array.isArray(list) ? list : [];
  setCachedCollection('staff_accounts', next);
  window.dispatchEvent(new Event('staff_updated'));
  syncListToCollection('staff_accounts', next);
}

export function getStoreSettings() {
  return getCachedSettings();
}

export function saveStoreSettings(settings) {
  const next = { ...(settings || {}) };
  setCachedSettings(next);
  window.dispatchEvent(new Event('settings_updated'));
  syncDocToFirestore('settings', 'store', next);
}

export function getStaffSession() {
  try {
    const raw = sessionStorage.getItem(STAFF_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.staffId || (parsed.expiresAt && Date.now() > parsed.expiresAt)) {
      sessionStorage.removeItem(STAFF_SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setStaffSession(session) {
  try {
    const payload = {
      ...session,
      expiresAt: Date.now() + SESSION_DURATION_MS,
    };
    sessionStorage.setItem(STAFF_SESSION_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
}

export function clearStaffSession() {
  try {
    sessionStorage.removeItem(STAFF_SESSION_KEY);
  } catch {
    // ignore storage errors
  }
  clearSensitiveMemory();
}

export function getAdminSession() {
  try {
    const raw = sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.expiresAt && Date.now() > parsed.expiresAt) {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setAdminSession(value) {
  try {
    const payload =
      typeof value === 'object' && value !== null
        ? { ...value, expiresAt: Date.now() + SESSION_DURATION_MS }
        : { email: String(value), expiresAt: Date.now() + SESSION_DURATION_MS };
    sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
}

export async function clearAdminSession() {
  try {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // ignore storage errors
  }
  clearSensitiveMemory();

  if (isFirebaseConfigured && auth?.currentUser) {
    try {
      await signOut(auth);
    } catch {
      // ignore Firebase signOut errors
    }
  }

  try {
    await fetch('/api/admin-logout', {
      method: 'POST',
      credentials: 'same-origin',
    });
  } catch {
    // ignore network error on logout cleanup
  }
}

function getCurrentFirebaseUser() {
  if (!isFirebaseConfigured || !auth) return Promise.resolve(null);
  if (auth.currentUser) return Promise.resolve(auth.currentUser);
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(user || null);
    });
    setTimeout(() => {
      try {
        unsubscribe();
      } catch {
        // ignore
      }
      resolve(auth.currentUser || null);
    }, 1500);
  });
}

/**
 * Verifies admin authentication against real Firebase Auth or server-signed HttpOnly cookie.
 * Spoofing sessionStorage in DevTools cannot bypass this check.
 */
export async function verifyAdminSession() {
  const fbUser = await getCurrentFirebaseUser();
  if (fbUser) {
    setAdminSession({ email: fbUser.email || 'admin', uid: fbUser.uid, mode: 'firebase' });
    return { authenticated: true, email: fbUser.email, mode: 'firebase' };
  }

  try {
    const res = await fetch('/api/admin-session', {
      method: 'GET',
      credentials: 'same-origin',
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.authenticated) {
        setAdminSession({ email: data.email, mode: 'server' });
        return { authenticated: true, email: data.email, mode: 'server' };
      }
    }
  } catch {
    // network failure falls through to unauthenticated
  }

  try {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // ignore
  }
  return { authenticated: false };
}
