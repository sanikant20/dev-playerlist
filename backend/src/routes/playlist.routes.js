import { Router } from 'express';
import { getPlaylist, getPlaylists, getYouTubePlaylist } from '../controllers/playlist.controller.js';

const router = Router();

router.get('/playlists', getPlaylists);
router.get('/playlist', getPlaylist);
router.get('/youtube-playlist/:playlistId', getYouTubePlaylist);

export default router;
