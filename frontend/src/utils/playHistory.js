const STORAGE_KEY = 'nepali-dev-play-history-v1';
const MAX_HISTORY_ITEMS = 120;

export function readPlayHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function writePlayHistory(history) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordTrackPlay(track, key) {
  if (!track || !key) return readPlayHistory();
  const history = readPlayHistory();
  const prev = history[key] || {};
  history[key] = {
    key,
    id: track.id,
    title: track.title,
    artist: track.artist,
    thumbnail: track.thumbnail || prev.thumbnail || '',
    duration: Number(track.duration) || prev.duration || 0,
    viewCount: track.viewCount != null ? Number(track.viewCount) : prev.viewCount ?? null,
    source: track.source || 'youtube',
    youtubeVideoId: track.youtubeVideoId || track.id,
    url: track.source === 'local' && !track.imported ? track.url : prev.url || undefined,
    playCount: (prev.playCount || 0) + 1,
    lastPlayedAt: Date.now(),
  };

  // Keep only the top MAX_HISTORY_ITEMS entries by playCount + recency
  const entries = Object.entries(history)
    .sort(([, a], [, b]) => {
      if ((b.playCount || 0) !== (a.playCount || 0)) {
        return (b.playCount || 0) - (a.playCount || 0);
      }
      return (b.lastPlayedAt || 0) - (a.lastPlayedAt || 0);
    })
    .slice(0, MAX_HISTORY_ITEMS);

  const trimmed = Object.fromEntries(entries);
  writePlayHistory(trimmed);
  return trimmed;
}

/**
 * Builds the automatic "Most Played" playlist:
 * 1. Tracks the user has played (sorted by playCount desc, then lastPlayedAt desc)
 * 2. Top-viewed tracks from the loaded catalog (numeric sort) to keep the list full
 */
export function buildMostPlayedTracks(history, catalogTracks = [], limit = 25) {
  const catalogByKey = new Map();
  for (const t of catalogTracks) {
    const key = `${t.source === 'local' ? 'local' : 'youtube'}:${t.id}`;
    catalogByKey.set(key, t);
  }

  const seen = new Set();
  const result = [];

  const personal = Object.values(history || {})
    .filter((entry) => entry && entry.playCount > 0)
    .sort((a, b) => {
      if (b.playCount !== a.playCount) return b.playCount - a.playCount;
      return (b.lastPlayedAt || 0) - (a.lastPlayedAt || 0);
    });

  for (const entry of personal) {
    const live = catalogByKey.get(entry.key);
    // Skip imported local tracks whose blob URL is no longer in the active library
    if (entry.source === 'local' && !live) continue;
    seen.add(entry.key);
    result.push({
      ...(live || entry),
      playlistTitle: 'Most Played',
      playCount: entry.playCount,
    });
    if (result.length >= limit) return result;
  }

  const popular = [...catalogTracks]
    .sort((a, b) => (Number(b.viewCount) || 0) - (Number(a.viewCount) || 0));

  for (const track of popular) {
    const key = `${track.source === 'local' ? 'local' : 'youtube'}:${track.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({
      ...track,
      playlistTitle: 'Most Played',
      playCount: history?.[key]?.playCount || 0,
    });
    if (result.length >= limit) break;
  }

  return result;
}
