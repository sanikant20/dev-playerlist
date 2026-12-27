import { useCallback, useEffect, useState } from 'react';
import {
  deleteImportedTrack,
  importAudioFiles,
  loadBundledTracks,
  loadImportedTracks,
} from '../utils/localLibrary';

export function useLocalLibrary() {
  const [bundled, setBundled] = useState([]);
  const [imported, setImported] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [bundledTracks, importedTracks] = await Promise.all([
        loadBundledTracks(),
        loadImportedTracks(),
      ]);
      setBundled(bundledTracks);
      setImported(importedTracks);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load the offline library');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const importFiles = useCallback(async (files) => {
    const added = await importAudioFiles(files);
    if (added.length) setImported((prev) => [...prev, ...added]);
    return added;
  }, []);

  const removeTrack = useCallback(async (id) => {
    const existing = imported.find((t) => t.id === id);
    await deleteImportedTrack(id);
    if (existing?.url) URL.revokeObjectURL(existing.url);
    setImported((prev) => prev.filter((t) => t.id !== id));
  }, [imported]);

  return {
    tracks: [...imported, ...bundled],
    imported,
    bundled,
    loading,
    error,
    refresh,
    importFiles,
    removeTrack,
  };
}
