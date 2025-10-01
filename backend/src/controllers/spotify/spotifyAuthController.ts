import { Request, Response } from 'express';
import querystring from 'querystring';
import axios from 'axios';
import dotenv from 'dotenv';
import User from '../../models/user.js';

dotenv.config();

const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID as string;
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET as string;
const SCOPE = 'user-modify-playback-state';
const REDIRECT_URI = process.env.SPOTIFY_REDIRECT_URI as string;

export async function SpotifyLogin(req: Request, res: Response) {
    const params = querystring.stringify({
        response_type: 'code',
        client_id: CLIENT_ID,
        scope: SCOPE,
        redirect_uri: REDIRECT_URI
    });
    console.log('Spotify Login successful');

    res.redirect('https://accounts.spotify.com/authorize?' + params);
}

export async function SpotifyCallback(req: Request, res: Response) {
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
        const userType = req.user as { userId: number; email: string } | undefined;

        if (!userType?.userId) {
            return res.status(401).json({ error: 'User not authenticated' });
        }
        console.log('User ID from JWT:', userType.userId);
        console.log('Spotify OAuth successful');
        console.log('Access Token:', access_token);
        console.log('Refresh Token:', refresh_token);
        console.log('Expires In:', expires_in);

        const user = await User.findByPk(userType.userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found, could not update keys' });
        }
        await user?.updateKeys('spotify', { api_key: access_token, refresh_key: refresh_token, expires_in: expires_in });
        console.log('Updated user keys for Spotify');

        res.json({ access_token, refresh_token, expires_in });
    } catch (err) {
        if (err instanceof Error) {
            res.status(500).json({ error: err.message });
        } else {
            res.status(500).json({ error: String(err) });
        }
    }
}

export async function SpotifyRefreshToken(req: Request, res: Response) {
    const userType = req.user as User | undefined;
    const userId = userType?.id;

    if (!userId) {
        return res.status(401).json({ error: 'Unauthorized: user not logged in.' });
    }
    console.log('User ID for token refresh:', userId);

    const user = await User.findByPk(userId);
    const userKey = await user?.getKey('spotify');
    const userRefreshToken = userKey?.refresh_key;

    if (!userRefreshToken) {
        return res.status(400).json({ error: 'No refresh token found for user' });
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

        await user?.updateKeys('spotify', { api_key: access_token, refresh_key: userRefreshToken, expires_in: expires_in });

        res.json({ access_token, expires_in });
    } catch (err) {
        res.status(500).json({ error: String(err) });
    }
}
