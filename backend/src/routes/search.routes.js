import { Router } from 'express';
import { discoverTracks, getCategories, searchTracks } from '../controllers/search.controller.js';

const router = Router();

router.get('/categories', getCategories);
router.get('/discover', discoverTracks);
router.get('/search', searchTracks);

export default router;
