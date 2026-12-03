// Pure Firebase-backed storage utility for Medicines in Healthbuddy Ayushman Medicals
import {
  deleteCollectionItem,
  getCachedCollection,
  setCachedCollection,
  syncListToCollection,
  upsertCollectionItem,
} from './firebaseBackend';

export function getMedicines() {
  return getCachedCollection('medicines');
}

export function saveMedicines(list) {
  const next = Array.isArray(list) ? list : [];
  setCachedCollection('medicines', next);
  window.dispatchEvent(new Event('medicines_updated'));
  syncListToCollection('medicines', next);
}

export function addMedicine(item) {
  const list = getMedicines();
  const newMed = {
    id: 'med-' + Date.now(),
    name: item.name.trim(),
    image: item.image ? item.image.trim() : '',
  };
  const updated = [newMed, ...list];
  setCachedCollection('medicines', updated);
  window.dispatchEvent(new Event('medicines_updated'));
  upsertCollectionItem('medicines', newMed.id, newMed);
  return newMed;
}

export function deleteMedicine(id) {
  const list = getMedicines();
  const updated = list.filter((m) => m.id !== id);
  setCachedCollection('medicines', updated);
  window.dispatchEvent(new Event('medicines_updated'));
  deleteCollectionItem('medicines', id);
  return updated;
}
