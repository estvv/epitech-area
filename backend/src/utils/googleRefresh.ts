import axios from 'axios';
import querystring from 'querystring';
import User from '../models/user.js';

export async function refreshGoogleAccessToken(userId: number): Promise<string> {
    const user = await User.findByPk(userId);

    if (!user) {
        throw new Error('User not found');
    }

    const key = await user.getKey('google');

    if (!key) {
        throw new Error('No Google key found for this user');
    }

    if (!user.google_id) {
        throw new Error("The user doesn't have a google id");
    }

    const now = Date.now();
    const expiresAt = key.expires_at ? new Date(key.expires_at).getTime() : 0;

    if (key.api_key && expiresAt - now > 60_000) {
        return key.api_key;
    }

    console.log(`Access token expired or missing for user ${userId}, refreshing...`);
    console.log(key.refresh_key);
    console.log(process.env.GOOGLE_CLIENT_ID);
    console.log(process.env.GOOGLE_CLIENT_SECRET);

    try {
        const response = await axios.post(
            'https://oauth2.googleapis.com/token',
            querystring.stringify({
                grant_type: 'refresh_token',
                refresh_token: key.refresh_key,
                client_id: process.env.GOOGLE_CLIENT_ID,
                client_secret: process.env.GOOGLE_CLIENT_SECRET
            }),
            { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
        );

        const { access_token, expires_in } = response.data;

        await user.updateKeys('google', {
            api_key: access_token,
            refresh_key: key.refresh_key,
            expires_in
        });

        console.log(`Refreshed Google token for user ${userId}`);

        const expiresIn = 3600;
        key.api_key = access_token;
        key.expires_at = new Date(Date.now() + expiresIn * 1000);
        await key.save();

        return access_token;
    } catch (err) {
        console.error(err);
        return "";
    }
}

export default refreshGoogleAccessToken;
