import { Request, Response } from 'express';
import querystring from 'querystring';
import dotenv from 'dotenv';
import axios from 'axios';
import { authenticateToken } from '../../middlewares/authMiddleware.js';
import { IService } from '../../types/services.js';
import User from '../../models/user.js';

dotenv.config();

const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID as string;
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET as string;
const SCOPE = 'user-modify-playback-state user-read-playback-state user-read-currently-playing';
const REDIRECT_URI = process.env.SPOTIFY_REDIRECT_URI as string;

export default class SpotifyService implements IService {
    // eslint-disable-next-line class-methods-use-this
    async login(req: Request, res: Response): Promise<void> {
        authenticateToken(req, res, async () => {
            const params = querystring.stringify({
                response_type: 'code',
                client_id: CLIENT_ID,
                scope: SCOPE,
                redirect_uri: REDIRECT_URI,
                show_dialog: true
            });
            console.log('Spotify Login initiated');
            res.redirect(`https://accounts.spotify.com/authorize?${params}`);
        });
    }

    // eslint-disable-next-line
    async callback(req: Request, res: Response): Promise<void> {
        authenticateToken(req, res, async () => {
            if (typeof req.query.code !== 'string') {
                res.status(400).json({ error: 'Missing code parameter' });
                return;
            }
            const { code } = req.query;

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
                const userType = req.user as { user_id: number; email: string } | undefined;

                if (!userType?.user_id) {
                    res.status(401).json({ error: 'User not authenticated' });
                    return;
                }
                console.log('User ID from JWT:', userType.user_id);
                console.log('Spotify OAuth successful');
                console.log('Access Token:', access_token);
                console.log('Refresh Token:', refresh_token);
                console.log('Expires In:', expires_in);

                const user = await User.findByPk(userType.user_id);
                if (!user) {
                    res.status(404).json({ error: 'User not found, could not update keys' });
                    return;
                }
                await user?.updateKeys('spotify', { api_key: access_token, refresh_key: refresh_token, expires_in });
                console.log('Updated user keys for Spotify');

                res.json({ access_token, refresh_token, expires_in });
            } catch (err) {
                if (err instanceof Error) {
                    res.status(500).json({ error: err.message });
                } else {
                    res.status(500).json({ error: String(err) });
                }
            }
        });
    }

    // eslint-disable-next-line
    async refreshToken(req: Request, res: Response): Promise<void> {
        authenticateToken(req, res, async () => {
            const userType = req.user as { user_id: number; email: string } | undefined;
            const user_id = userType?.user_id;

            if (!user_id) {
                res.status(401).json({ error: 'Unauthorized: user not logged in.' });
                return;
            }
            console.log('User ID for token refresh:', user_id);

            const user = await User.findByPk(user_id);
            const userKey = await user?.getKey('spotify');
            const userRefreshToken = userKey?.refresh_key;

            if (!userRefreshToken) {
                res.status(400).json({ error: 'No refresh token found for user' });
                return;
            }

            try {
                const response = await axios.post(
                    'https://accounts.spotify.com/api/token',
                    querystring.stringify({
                        grant_type: 'refresh_token',
                        refresh_token: userRefreshToken,
                        client_id: CLIENT_ID,
                        client_secret: CLIENT_SECRET
                    }),
                    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
                );
                const { access_token, expires_in } = response.data;

                console.log('New Access Token:', access_token);
                console.log('Expires In:', expires_in);

                await user?.updateKeys('spotify', { api_key: access_token, refresh_key: userRefreshToken, expires_in });

                res.json({ access_token, expires_in });
            } catch (err) {
                res.status(500).json({ error: String(err) });
            }
        });
    }

    // eslint-disable-next-line
    async logout(req: Request, res: Response): Promise<void> {
        const userType = req.user as { user_id: number; email: string } | undefined;
        const user_id = userType?.user_id;

        if (!user_id) {
            res.status(401).json({ error: 'Unauthorized: user not logged in.' });
            return;
        }

        try {
            const user = await User.findByPk(user_id);
            if (!user) {
                res.status(404).json({ error: 'User not found.' });
                return;
            }

            await user.updateKeys('spotify', {
                api_key: '',
                refresh_key: '',
                expires_in: 0
            });

            res.json({ message: 'Spotify tokens removed. User is logged out of Spotify.' });
        } catch (err) {
            res.status(500).json({ error: String(err) });
        }
    }
}
