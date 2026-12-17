import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/firebaseConfig';

const LEGACY_LOCAL_KEYS = [
  'hb_prescriptions',
  'hb_staff_accounts',
  'healthbuddy_medicines_data',
  'hb_store_settings',
  'hb_admin_auth',
  'hb_staff_auth',
];

const DEFAULT_EMPTY_SETTINGS = {
  storeName: '',
  upiId: '',
  customQrImage: '',
  helpline: '',
};

const memoryStore = {
  prescriptions: [],
  staff_accounts: [],
  medicines: [],
  settings: { ...DEFAULT_EMPTY_SETTINGS },
};

let firebaseSyncStatus = {
  state: isFirebaseConfigured ? 'connecting' : 'offline',
  message: isFirebaseConfigured ? 'Connecting to Firebase...' : 'Firebase not configured in .env',
};

function setStatus(state, message) {
  firebaseSyncStatus = { state, message };
  window.dispatchEvent(
    new CustomEvent('firebase_status_changed', { detail: firebaseSyncStatus })
  );
}

export function getFirebaseSyncStatus() {
  return firebaseSyncStatus;
}

export function clearLegacyLocalStorage() {
  try {
    LEGACY_LOCAL_KEYS.forEach((key) => {
      if (localStorage.getItem(key) !== null) {
        localStorage.removeItem(key);
      }
    });
  } catch {
    // Ignore storage access errors
  }
}

export function clearSensitiveMemory() {
  memoryStore.prescriptions = [];
  memoryStore.staff_accounts = [];
  memoryStore.settings = { ...DEFAULT_EMPTY_SETTINGS };
  window.dispatchEvent(new Event('prescriptions_updated'));
  window.dispatchEvent(new Event('staff_updated'));
  window.dispatchEvent(new Event('settings_updated'));
}

export function getCachedCollection(collectionName) {
  const list = memoryStore[collectionName];
  return Array.isArray(list) ? list : [];
}

export function setCachedCollection(collectionName, list) {
  memoryStore[collectionName] = Array.isArray(list) ? list : [];
}

export function getCachedSettings() {
  return { ...DEFAULT_EMPTY_SETTINGS, ...memoryStore.settings };
}

export function setCachedSettings(settings) {
  memoryStore.settings = { ...DEFAULT_EMPTY_SETTINGS, ...(settings || {}) };
}

function cleanDoc(obj) {
  const out = {};
  Object.entries(obj || {}).forEach(([k, v]) => {
    if (v !== undefined) out[k] = v;
  });
  return out;
}

/**
 * Fetch a collection directly from Firestore (useful on login or cold start).
 */
export async function fetchCollectionOnce(collectionName) {
  if (!isFirebaseConfigured || !db) return getCachedCollection(collectionName);
  try {
    const snap = await getDocs(collection(db, collectionName));
    const list = [];
    snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
    setCachedCollection(collectionName, list);
    setStatus('connected', 'Firebase Firestore connected');
    return list;
  } catch (err) {
    console.error(`[Firebase] Failed to fetch ${collectionName}:`, err);
    setStatus('error', err?.message || 'Firestore read failed');
    return getCachedCollection(collectionName);
  }
}

/**
 * Upserts a single document in a Firestore collection.
 */
export async function upsertCollectionItem(collectionName, docId, item) {
  if (!isFirebaseConfigured || !db || !docId) return;
  const payload = cleanDoc(item);
  try {
    await setDoc(doc(db, collectionName, String(docId)), payload, { merge: true });
    setStatus('connected', 'Firebase Firestore synced');
  } catch (err) {
    // Retry without embedded large DataURL if Firestore 1MB doc limit was hit
    const hasInlineDataUrl =
      (typeof payload.fileUrl === 'string' && payload.fileUrl.startsWith('data:')) ||
      (Array.isArray(payload.files) &&
        payload.files.some((f) => typeof f?.url === 'string' && f.url.startsWith('data:')));

    if (hasInlineDataUrl) {
      try {
        const compactPayload = {
          ...payload,
          fileUrl:
            typeof payload.fileUrl === 'string' && payload.fileUrl.startsWith('data:')
              ? ''
              : payload.fileUrl || '',
          ...(Array.isArray(payload.files)
            ? {
                files: payload.files.map((f) => ({
                  ...f,
                  url: typeof f?.url === 'string' && f.url.startsWith('data:') ? '' : f?.url || '',
                })),
              }
            : {}),
        };
        await setDoc(doc(db, collectionName, String(docId)), compactPayload, { merge: true });
        setStatus('connected', 'Firebase Firestore synced');
        return;
      } catch (retryErr) {
        console.error(`[Firebase] Compact retry failed for ${collectionName}/${docId}:`, retryErr);
      }
    }
    console.error(`[Firebase] Failed to upsert ${collectionName}/${docId}:`, err);
    setStatus('error', err?.message || 'Firestore write failed (check Firestore Rules)');
    throw err;
  }
}

/**
 * Deletes a single document from a Firestore collection.
 */
export async function deleteCollectionItem(collectionName, docId) {
  if (!isFirebaseConfigured || !db || !docId) return;
  try {
    await deleteDoc(doc(db, collectionName, String(docId)));
    setStatus('connected', 'Firebase Firestore synced');
  } catch (err) {
    console.error(`[Firebase] Failed to delete ${collectionName}/${docId}:`, err);
    setStatus('error', err?.message || 'Firestore delete failed (check Firestore Rules)');
  }
}

/**
 * Syncs an entire array of items (each must have `id`) to a Firestore collection.
 */
export async function syncListToCollection(collectionName, list) {
  if (!isFirebaseConfigured || !db || !Array.isArray(list)) return;
  try {
    const colRef = collection(db, collectionName);
    const snap = await getDocs(colRef);
    const currentIds = new Set(list.map((item) => String(item.id)));

    const deletions = [];
    snap.forEach((docSnap) => {
      if (!currentIds.has(docSnap.id)) {
        deletions.push(deleteDoc(doc(db, collectionName, docSnap.id)));
      }
    });

    const writes = list.map((item) =>
      setDoc(doc(db, collectionName, String(item.id)), cleanDoc(item), { merge: true })
    );

    await Promise.all([...deletions, ...writes]);
    setStatus('connected', 'Firebase Firestore synced');
  } catch (err) {
    console.error(`[Firebase] Sync failed for ${collectionName}:`, err);
    setStatus('error', err?.message || 'Firestore write failed (check Firestore Rules)');
  }
}

/**
 * Syncs a single object document to Firestore (e.g. settings/store).
 */
export async function syncDocToFirestore(collectionName, docId, data) {
  if (!isFirebaseConfigured || !db || !data) return;
  try {
    await setDoc(doc(db, collectionName, docId), cleanDoc(data), { merge: true });
    setStatus('connected', 'Firebase Firestore synced');
  } catch (err) {
    console.error(`[Firebase] Sync failed for ${collectionName}/${docId}:`, err);
    setStatus('error', err?.message || 'Firestore write failed (check Firestore Rules)');
  }
}

/**
 * Public-safe real-time sync: subscribes ONLY to the public medicines catalog.
 * Sensitive collections (prescriptions, staff_accounts, settings) are NOT fetched on public pages.
 */
export function startPublicCatalogSync() {
  clearLegacyLocalStorage();

  if (!isFirebaseConfigured || !db) {
    setStatus('offline', 'Firebase not configured in .env');
    return () => {};
  }

  setStatus('connecting', 'Connecting to Firebase Firestore...');
  const unsubMedicines = onSnapshot(
    collection(db, 'medicines'),
    (snap) => {
      setStatus('connected', 'Firebase Live');
      const list = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
      memoryStore.medicines = list;
      window.dispatchEvent(new Event('medicines_updated'));
    },
    (err) => {
      console.error('[Firebase] Medicines listener error:', err);
      setStatus('error', err?.message || 'Check Firestore security rules');
    }
  );

  return () => {
    try {
      unsubMedicines();
    } catch {
      // ignore cleanup errors
    }
  };
}

/**
 * Protected real-time sync for verified Admin or Staff sessions only.
 */
export function startProtectedPanelSync(role = 'staff') {
  if (!isFirebaseConfigured || !db) {
    return () => {};
  }

  const unsubscribers = [];

  unsubscribers.push(
    onSnapshot(
      collection(db, 'prescriptions'),
      (snap) => {
        setStatus('connected', 'Firebase Live');
        const list = [];
        snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
        list.sort(
          (a, b) =>
            Number(b.createdAtMs || 0) - Number(a.createdAtMs || 0) ||
            String(b.id).localeCompare(String(a.id))
        );
        memoryStore.prescriptions = list;
        window.dispatchEvent(new Event('prescriptions_updated'));
      },
      (err) => {
        console.error('[Firebase] Prescriptions listener error:', err);
        setStatus('error', err?.message || 'Check Firestore security rules');
      }
    )
  );

  unsubscribers.push(
    onSnapshot(
      doc(db, 'settings', 'store'),
      (snap) => {
        setStatus('connected', 'Firebase Live');
        if (snap.exists()) {
          memoryStore.settings = { ...DEFAULT_EMPTY_SETTINGS, ...snap.data() };
          window.dispatchEvent(new Event('settings_updated'));
        }
      },
      (err) => {
        console.error('[Firebase] Settings listener error:', err);
        setStatus('error', err?.message || 'Check Firestore security rules');
      }
    )
  );

  if (role === 'admin') {
    unsubscribers.push(
      onSnapshot(
        collection(db, 'staff_accounts'),
        (snap) => {
          setStatus('connected', 'Firebase Live');
          const list = [];
          snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
          memoryStore.staff_accounts = list;
          window.dispatchEvent(new Event('staff_updated'));
        },
        (err) => {
          console.error('[Firebase] Staff listener error:', err);
          setStatus('error', err?.message || 'Check Firestore security rules');
        }
      )
    );
  }

  return () => {
    unsubscribers.forEach((unsub) => {
      try {
        unsub();
      } catch {
        // ignore cleanup errors
      }
    });
  };
}

export const startFirebaseRealtimeSync = startPublicCatalogSync;
