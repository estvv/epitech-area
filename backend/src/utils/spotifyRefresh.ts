import axios from 'axios';
import querystring from 'querystring';
import User from '../models/user.js';
import Key from '../models/key.js';

export async function refreshSpotifyAccessToken(userId: number): Promise<string> {
    const user = await User.findByPk(userId);

    if (!user) {
        throw new Error('User not found');
    }

    const key = await Key.findOne({
        where: { user_id: user.id, service_code: 'spotify' }
    });

    if (!key) {
        throw new Error('No Spotify key found for this user');
    }

    const now = Date.now();
    const expiresAt = key.expires_at ? new Date(key.expires_at).getTime() : 0;

    if (key.api_key && expiresAt - now > 60_000) {
        return key.api_key;
    }

    console.log(`Access token expired or missing for user ${userId}, refreshing...`);

    const response = await axios.post(
        'https://accounts.spotify.com/api/token',
        querystring.stringify({
            grant_type: 'refresh_token',
            refresh_token: key.refresh_key,
            client_id: process.env.SPOTIFY_CLIENT_ID,
            client_secret: process.env.SPOTIFY_CLIENT_SECRET
        }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );

    const { access_token, expires_in } = response.data;

    await user.updateKeys('spotify', {
        api_key: access_token,
        refresh_key: key.refresh_key,
        expires_in
    });

    console.log(`Refreshed Spotify token for user ${userId}`);

    key.api_key = access_token;
    key.expires_at = new Date(Date.now() + (expires_in ?? 3600) * 1000);
    await key.save();

    return access_token;
}

export default refreshSpotifyAccessToken;
