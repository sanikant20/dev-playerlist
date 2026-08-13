import axios from 'axios';

const API_KEY = process.env.YOUTUBE_API_KEY;
const BASE_URL = 'https://www.googleapis.com/youtube/v3';
const MAX_PAGES = 10;
const MAX_RESULTS_PER_PAGE = 50;
const CHUNK_SIZE = 50;

function convertIsoDuration(iso) {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?/);
  if (!match) return 0;
  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseFloat(match[3] || '0');
  return hours * 3600 + minutes * 60 + seconds;
}

function pickThumbnail(thumbnails) {
  return (
    thumbnails?.maxres?.url ||
    thumbnails?.standard?.url ||
    thumbnails?.high?.url ||
    thumbnails?.medium?.url ||
    thumbnails?.default?.url ||
    ''
  );
}

async function fetchVideoDetails(videoIds) {
  const map = {};
  for (let i = 0; i < videoIds.length; i += CHUNK_SIZE) {
    const chunk = videoIds.slice(i, i + CHUNK_SIZE);
    const { data } = await axios.get(`${BASE_URL}/videos`, {
      params: { key: API_KEY, part: 'contentDetails,statistics', id: chunk.join(',') },
    });
    for (const item of data.items) {
      map[item.id] = {
        duration: convertIsoDuration(item.contentDetails?.duration || ''),
        viewCount: item.statistics?.viewCount,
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
        key: API_KEY,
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
    params: { key: API_KEY, part: 'snippet', id: playlistIds.join(',') },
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

  const tracks = items.map((item, index) => {
    const videoId = item.contentDetails.videoId;
    const snippet = item.snippet;
    const meta = details[videoId] || {};
    return {
      id: videoId,
      index,
      title: snippet.title || 'Untitled',
      artist: snippet.videoOwnerChannelTitle || 'Nepali Developer',
      thumbnail: pickThumbnail(snippet.thumbnails),
      duration: meta.duration || 0,
      viewCount: meta.viewCount,
      youtubeVideoId: videoId,
      publishedAt: snippet.publishedAt,
      description: snippet.description || '',
    };
  });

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
