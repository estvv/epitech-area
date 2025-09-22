import { Router, Request, Response } from 'express';
import querystring from 'querystring';
import axios from 'axios';

const router = Router();

// Your Spotify constants
const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID as string;
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET as string;
const SCOPE = 'user-modify-playback-state';
const REDIRECT_URI = process.env.SPOTIFY_REDIRECT_URI as string;

router.get('/login', (req: Request, res: Response) => {
    const params = querystring.stringify({
        response_type: 'code',
        client_id: CLIENT_ID,
        scope: SCOPE,
        redirect_uri: REDIRECT_URI
    });
    res.redirect('https://accounts.spotify.com/authorize?' + params);
});

router.get('/callback', async (req: Request, res: Response) => {
    if (typeof req.query.code !== 'string') {
        return res.status(400).json({ error: 'Missing code parameter' });
    }
    const code = req.query.code;

    try {
        const response = await axios.post(
            'https://accounts.spotify.com/api/token',
            querystring.stringify({
                grant_type: 'authorization_code',
                code,
                redirect_uri: REDIRECT_URI,
                client_id: CLIENT_ID,
                client_secret: CLIENT_SECRET
            }),
            { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
        );
        const { access_token, refresh_token, expires_in } = response.data;

        console.log('Access Token:', access_token);
        console.log('Refresh Token:', refresh_token);
        console.log('Expires In:', expires_in);
        // TODO: store tokens and expires_at with user_id in database

        res.json({ access_token, refresh_token, expires_in });
    } catch (err) {
        if (err instanceof Error) {
            res.status(500).json({ error: err.message });
        } else {
            res.status(500).json({ error: String(err) });
        }
    }
});

router.get('/refresh_token', async (req: Request, res: Response) => {
    if (typeof req.query.user_id !== 'string') {
        return res.status(400).json({ error: 'Missing user_id parameter' });
    }
    const userId = req.query.user_id;
    console.log('User ID for token refresh:', userId);

    // TODO: récupérer refresh_token en base avec userId
    const refresh_token_from_db = 'REFRESH_TOKEN_FROM_DB';

    if (!refresh_token_from_db) {
        return res.status(400).json({ error: 'No refresh token found for user' });
    }

    try {
        const response = await axios.post(
            'https://accounts.spotify.com/api/token',
            querystring.stringify({
                grant_type: 'refresh_token',
                refresh_token: refresh_token_from_db,
                client_id: CLIENT_ID,
                client_secret: CLIENT_SECRET
            }),
            { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
        );
        const { access_token, expires_in } = response.data;

        console.log('New Access Token:', access_token);
        console.log('Expires In:', expires_in);

        // TODO: mettre à jour access_token + expires_at en base

        res.json({ access_token, expires_in });
    } catch (err) {
        res.status(500).json({ error: String(err) });
    }
});

module.exports = router;
