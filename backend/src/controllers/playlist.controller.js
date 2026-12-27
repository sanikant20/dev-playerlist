import { fetchPlaylistFromYouTube, fetchPlaylistsFromYouTube, fetchVideosByIds } from '../services/youtube.service.js';
import demoPlaylist from '../data/demo-playlist.js';

function parsePlaylistIds(value) {
  return (value || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
}

function playlistIdsFrom(req) {
  let ids = parsePlaylistIds(req.query.playlistIds);
  if (!ids.length) ids = parsePlaylistIds(req.query.playlistId);
  if (!ids.length) ids = parsePlaylistIds(process.env.YOUTUBE_PLAYLIST_ID);
  return ids;
}

function demoResponse() {
  return {
    source: 'demo',
    message: 'YOUTUBE_API_KEY is not set — serving demo playlist.',
    playlists: [{ id: 'demo', title: 'Demo Playlist', count: demoPlaylist.length, tracks: demoPlaylist }],
    totalTracks: demoPlaylist.length,
  };
}

export async function getPlaylists(req, res, next) {
  try {
    if (!process.env.YOUTUBE_API_KEY) {
      return res.json(demoResponse());
    }

    const videoIds = parsePlaylistIds(process.env.YOUTUBE_VIDEO_IDS);
    if (videoIds.length) {
      const tracks = await fetchVideosByIds(videoIds);
      return res.json({
        source: 'youtube',
        playlists: [{ id: 'featured', title: 'Featured songs', count: tracks.length, tracks }],
        totalTracks: tracks.length,
      });
    }

    const playlistIds = playlistIdsFrom(req);
    if (!playlistIds.length) {
      return res.status(400).json({
        message:
          'Missing playlist. Set YOUTUBE_PLAYLIST_ID (comma-separated) in backend/.env or call /api/playlists?playlistIds=ID1,ID2',
      });
    }

    const playlists = await fetchPlaylistsFromYouTube(playlistIds);
    const totalTracks = playlists.reduce((sum, p) => sum + p.tracks.length, 0);
    res.json({
      source: 'youtube',
      playlists: playlists.map((p) => ({ ...p, count: p.tracks.length })),
      totalTracks,
    });
  } catch (err) {
    next(err);
  }
}

export async function getPlaylist(req, res, next) {
  try {
    if (!process.env.YOUTUBE_API_KEY) {
      return res.json(demoResponse());
    }

    const videoIds = parsePlaylistIds(process.env.YOUTUBE_VIDEO_IDS);
    if (videoIds.length) {
      const tracks = await fetchVideosByIds(videoIds);
      return res.json({ source: 'youtube', playlistIds: ['featured'], playlists: [{ id: 'featured', title: 'Featured songs', count: tracks.length }], count: tracks.length, tracks });
    }

    const playlistIds = playlistIdsFrom(req);
    if (!playlistIds.length) {
      return res.status(400).json({
        message:
          'Missing playlist. Set YOUTUBE_PLAYLIST_ID (comma-separated) in backend/.env or call /api/playlist?playlistIds=ID1,ID2',
      });
    }

    const playlists = await fetchPlaylistsFromYouTube(playlistIds);
    const tracks = playlists.flatMap((p) =>
      p.tracks.map((t) => ({ ...t, playlistId: p.id, playlistTitle: p.title }))
    );
    res.json({
      source: 'youtube',
      playlistIds,
      playlists: playlists.map((p) => ({ id: p.id, title: p.title, count: p.tracks.length })),
      count: tracks.length,
      tracks,
    });
  } catch (err) {
    next(err);
  }
}

export async function getYouTubePlaylist(req, res, next) {
  try {
    const { playlistId } = req.params;
    if (!process.env.YOUTUBE_API_KEY) {
      return res.status(400).json({ message: 'YOUTUBE_API_KEY is not configured in backend/.env' });
    }
    const { tracks } = await fetchPlaylistFromYouTube(playlistId);
    res.json({ source: 'youtube', playlistId, count: tracks.length, tracks });
  } catch (err) {
    next(err);
  }
}
