import { searchYouTube } from '../services/youtube.service.js';
import demoPlaylist from '../data/demo-playlist.js';
import { MUSIC_CATEGORIES, getCategory, pickRandomCategory } from '../data/music-categories.js';

const DISCOVERY_CACHE = new Map();
const CACHE_TTL_MS = 15 * 60 * 1000;

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function getCategories(req, res) {
  res.set('Cache-Control', 'public, max-age=3600');
  res.json({
    categories: MUSIC_CATEGORIES.map(({ id, label }) => ({ id, label })),
  });
}

export async function searchTracks(req, res, next) {
  res.set('Cache-Control', 'no-store');
  const query = String(req.query.q || '').trim();
  if (!query) {
    return res.status(400).json({ message: 'Provide a search query with ?q=' });
  }

  if (!process.env.YOUTUBE_API_KEY) {
    const needle = query.toLowerCase();
    const tracks = demoPlaylist
      .filter((t) => `${t.title} ${t.artist} ${t.description}`.toLowerCase().includes(needle))
      .map((t) => ({ ...t, source: 'youtube' }));
    return res.json({
      query,
      source: 'demo',
      message: 'YOUTUBE_API_KEY is not set — searching the demo playlist only. Local offline tracks still work.',
      tracks,
      nextPageToken: null,
    });
  }

  try {
    const musicOnly = req.query.musicOnly === 'true' || req.query.musicOnly === '1';
    const maxResults = Number(req.query.maxResults) || 50;
    const result = await searchYouTube(query, String(req.query.pageToken || ''), { musicOnly, maxResults });
    res.json({ query, musicOnly, source: 'youtube', ...result });
  } catch (err) {
    next(err);
  }
}

function shuffleTracks(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function discoverTracks(req, res, next) {
  res.set('Cache-Control', 'no-store');
  if (!process.env.YOUTUBE_API_KEY) {
    return res.status(503).json({
      message: 'YOUTUBE_API_KEY is not configured — set it in backend/.env for Hindi, Nepali, and Bhojpuri discovery.',
    });
  }

  const category = getCategory(String(req.query.category || '')) || pickRandomCategory();
  const query = randomFrom(category.queries);
  const cacheKey = query.toLowerCase();
  const cached = DISCOVERY_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.time < CACHE_TTL_MS) {
    return res.json({
      category: category.id,
      label: category.label,
      query,
      source: 'youtube',
      tracks: shuffleTracks(cached.data.tracks),
      nextPageToken: cached.data.nextPageToken,
    });
  }

  try {
    const result = await searchYouTube(query, '', { maxResults: 50 });
    if (result.tracks.length) {
      DISCOVERY_CACHE.set(cacheKey, { time: Date.now(), data: result });
    }
    res.json({
      category: category.id,
      label: category.label,
      query,
      source: 'youtube',
      ...result,
      tracks: shuffleTracks(result.tracks),
    });
  } catch (err) {
    next(err);
  }
}
