const DB_NAME = 'nepali-dev-offline-library';
const STORE = 'tracks';
const DB_VERSION = 1;

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function runTransaction(mode, operation) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = operation(tx.objectStore(STORE));
    tx.oncomplete = () => {
      db.close();
      resolve(request?.result);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
    tx.onabort = () => {
      db.close();
      reject(tx.error || new Error('Transaction aborted'));
    };
  });
}

export async function loadBundledTracks() {
  try {
    const base = import.meta.env.BASE_URL || '/';
    const response = await fetch(`${base}audio/library.json`);
    if (!response.ok) return [];
    const items = await response.json();
    return items.map((item) => ({
      ...item,
      url: item.url.startsWith('/') ? `${base.replace(/\/$/, '')}${item.url}` : item.url,
      source: 'local',
      bundled: true,
    }));
  } catch {
    return [];
  }
}

export async function loadImportedTracks() {
  try {
    const records = (await runTransaction('readonly', (store) => store.getAll())) || [];
    return records.map((record) => ({
      id: record.id,
      title: record.title,
      artist: record.artist || 'Local file',
      url: URL.createObjectURL(record.blob),
      duration: record.duration || 0,
      fileName: record.fileName,
      imported: true,
      source: 'local',
    }));
  } catch {
    return [];
  }
}

function titleFromFileName(name) {
  return String(name || 'Untitled')
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .trim();
}

export async function importAudioFiles(files) {
  const audioFiles = Array.from(files || []).filter(
    (file) => file.type.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|flac|aac|webm)$/i.test(file.name)
  );
  const added = [];
  for (const file of audioFiles) {
    const id = `imported-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const record = {
      id,
      title: titleFromFileName(file.name),
      artist: 'Local file',
      fileName: file.name,
      blob: file,
      duration: 0,
      source: 'local',
    };
    await runTransaction('readwrite', (store) => store.put(record));
    added.push({
      id,
      title: record.title,
      artist: record.artist,
      fileName: file.name,
      url: URL.createObjectURL(file),
      duration: 0,
      imported: true,
      source: 'local',
    });
  }
  return added;
}

export async function deleteImportedTrack(id) {
  await runTransaction('readwrite', (store) => store.delete(id));
}
