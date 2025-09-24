import { Router } from 'express';
import { SpotifyLogin, SpotifyCallback, SpotifyRefreshToken } from '../../controllers/spotify/spotifyAuthController.js';

const router = Router();

// OAuth2 routes
router.get('/login', SpotifyLogin);
router.get('/callback', SpotifyCallback);
router.get('/refresh_token', SpotifyRefreshToken);

export default router;
