import axios from 'axios';
import { isAllowedLanguageTrack } from '../data/music-categories.js';

const BASE_URL = 'https://www.googleapis.com/youtube/v3';
const MAX_PAGES = 10;
const MAX_RESULTS_PER_PAGE = 50;
const CHUNK_SIZE = 50;
const SEARCH_MAX_RESULTS = 50;

function getApiKey() {
  if (!process.env.YOUTUBE_API_KEY) {
    const err = new Error('YOUTUBE_API_KEY is not configured in backend/.env');
    err.status = 503;
    throw err;
  }
  return process.env.YOUTUBE_API_KEY;
}

function decodeHtmlEntities(value) {
  return String(value || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function convertIsoDuration(iso) {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?/);
  if (!match) return 0;
  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseFloat(match[3] || '0');
  return hours * 3600 + minutes * 60 + seconds;
}

function parseViewCount(value) {
  if (value == null || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

// Prefer lightweight medium/hq thumbnails instead of huge 1280x720 maxres for faster loads on low networks
function pickThumbnail(thumbnails) {
  return (
    thumbnails?.medium?.url ||
    thumbnails?.high?.url ||
    thumbnails?.standard?.url ||
    thumbnails?.default?.url ||
    thumbnails?.maxres?.url ||
    ''
  );
}

async function fetchVideoDetails(videoIds) {
  const map = {};
  for (let i = 0; i < videoIds.length; i += CHUNK_SIZE) {
    const chunk = videoIds.slice(i, i + CHUNK_SIZE);
    const { data } = await axios.get(`${BASE_URL}/videos`, {
      params: { key: getApiKey(), part: 'contentDetails,statistics', id: chunk.join(',') },
    });
    for (const item of data.items) {
      map[item.id] = {
        duration: convertIsoDuration(item.contentDetails?.duration || ''),
        viewCount: parseViewCount(item.statistics?.viewCount),
      };
    }
  }
  return map;
}

async function fetchAllPlaylistItems(playlistId) {
  const items = [];
  let pageToken = '';
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const { data } = await axios.get(`${BASE_URL}/playlistItems`, {
      params: {
        key: getApiKey(),
        part: 'snippet,contentDetails',
        playlistId,
        maxResults: MAX_RESULTS_PER_PAGE,
        pageToken,
      },
    });
    items.push(...data.items);
    pageToken = data.nextPageToken || '';
    if (!pageToken) break;
  }
  return items;
}

export async function fetchPlaylistTitles(playlistIds) {
  if (!playlistIds.length) return {};
  const { data } = await axios.get(`${BASE_URL}/playlists`, {
    params: { key: getApiKey(), part: 'snippet', id: playlistIds.join(',') },
  });
  const map = {};
  for (const item of data.items) map[item.id] = item.snippet?.title || 'Untitled playlist';
  return map;
}

export async function fetchPlaylistFromYouTube(playlistId) {
  const rawItems = await fetchAllPlaylistItems(playlistId);
  const items = rawItems.filter((item) => item.snippet?.resourceId?.kind === 'youtube#video');
  const videoIds = [...new Set(items.map((item) => item.contentDetails.videoId))];
  const details = await fetchVideoDetails(videoIds);

  const tracks = items
    .map((item, index) => {
      const videoId = item.contentDetails.videoId;
      const snippet = item.snippet;
      const meta = details[videoId] || {};
      return {
        id: videoId,
        index,
        title: decodeHtmlEntities(snippet.title || 'Untitled'),
        artist: decodeHtmlEntities(snippet.videoOwnerChannelTitle || 'SafarFM'),
        thumbnail: pickThumbnail(snippet.thumbnails),
        duration: meta.duration || 0,
        viewCount: meta.viewCount ?? null,
        youtubeVideoId: videoId,
        publishedAt: snippet.publishedAt,
        description: decodeHtmlEntities(snippet.description || ''),
      };
    })
    .filter(isAllowedLanguageTrack);

  return { id: playlistId, tracks };
}

export async function fetchPlaylistsFromYouTube(playlistIds) {
  const titles = await fetchPlaylistTitles(playlistIds);
  const results = await Promise.all(playlistIds.map((id) => fetchPlaylistFromYouTube(id)));
  return results.map(({ id, tracks }) => ({
    id,
    title: titles[id] || 'Untitled playlist',
    tracks,
  }));
}

export async function fetchVideosByIds(videoIds) {
  const ids = [...new Set(videoIds.map((id) => id.trim()).filter(Boolean))];
  if (!ids.length) return [];
  const tracks = [];
  for (let i = 0; i < ids.length; i += CHUNK_SIZE) {
    const chunk = ids.slice(i, i + CHUNK_SIZE);
    const { data } = await axios.get(`${BASE_URL}/videos`, {
      params: { key: getApiKey(), part: 'snippet,contentDetails,statistics', id: chunk.join(',') },
    });
    for (const item of data.items) {
      const snippet = item.snippet || {};
      const track = {
        id: item.id,
        index: tracks.length,
        title: decodeHtmlEntities(snippet.title || 'Untitled'),
        artist: decodeHtmlEntities(snippet.channelTitle || 'YouTube'),
        thumbnail: pickThumbnail(snippet.thumbnails),
        duration: convertIsoDuration(item.contentDetails?.duration || ''),
        viewCount: parseViewCount(item.statistics?.viewCount),
        youtubeVideoId: item.id,
        publishedAt: snippet.publishedAt,
        description: decodeHtmlEntities(snippet.description || ''),
        source: 'youtube',
      };
      if (isAllowedLanguageTrack(track)) {
        tracks.push(track);
      }
    }
  }
  return tracks;
}

export async function searchYouTube(query, pageToken = '', options = {}) {
  const { musicOnly = false, maxResults = SEARCH_MAX_RESULTS } = options;
  const { data } = await axios.get(`${BASE_URL}/search`, {
    params: {
      key: getApiKey(),
      part: 'snippet',
      type: 'video',
      ...(musicOnly ? { videoCategoryId: 10 } : {}),
      maxResults: Math.min(50, Math.max(1, maxResults)),
      q: query,
      pageToken: pageToken || undefined,
    },
  });

  const videoIds = [...new Set(data.items.map((item) => item.id?.videoId).filter(Boolean))];
  const details = videoIds.length ? await fetchVideoDetails(videoIds) : {};

  const seenTitles = new Set();
  const tracks = data.items
    .filter((item) => item.id?.videoId)
    .map((item) => {
      const videoId = item.id.videoId;
      const snippet = item.snippet || {};
      const meta = details[videoId] || {};
      return {
        id: videoId,
        title: decodeHtmlEntities(snippet.title || 'Untitled'),
        artist: decodeHtmlEntities(snippet.channelTitle || 'YouTube'),
        thumbnail: pickThumbnail(snippet.thumbnails),
        duration: meta.duration || 0,
        viewCount: meta.viewCount ?? null,
        youtubeVideoId: videoId,
        publishedAt: snippet.publishedAt,
        description: decodeHtmlEntities(snippet.description || ''),
        source: 'youtube',
      };
    })
    .filter(isAllowedLanguageTrack)
    .filter((track) => {
      const normalized = track.title.toLowerCase().replace(/[^a-z0-9\u0900-\u097F]+/g, '').slice(0, 60);
      if (!normalized || seenTitles.has(normalized)) return false;
      seenTitles.add(normalized);
      return true;
    });

  return { tracks, nextPageToken: data.nextPageToken || null };
}
