import querystring from 'querystring';
import axios from 'axios';
import type { ReactionPayload } from '../../types/events.js';
import Key from '../../models/key.js';
import User from '../../models/user.js';

export type GmailSendMailPayload = {
    from?: string;
    to: string;
    subject?: string;
    body?: string;
};

export type GmailSendMailOutput = {
    to: string;
    subject: string;
    body: string;
};

async function getGoogleKey(userId: number): Promise<Key | null> {
    const user = await User.findByPk(userId);

    if (!user) {
        return null;
    }

    return await user.getKey('google');
}

function encodeMail(from: string, to: string, subject: string, body: string): string {
    const headers = [
        `From: ${from}`,
        `To: ${to}`,
        `Subject: ${subject}`,
        `MIME-Version: 1.0`,
        `Content-Type: text/plain; charset=UTF-8`,
        `Content-Transfer-Encoding: base64`
    ].join('\r\n');

    const message = `${headers}\r\n\r\n${Buffer.from(body, 'utf8').toString('base64')}`;
    const base64url = Buffer.from(message, 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/u, '');

    return base64url;
}

async function refreshAccessToken(userId: number): Promise<{ accessToken: string; expiresIn: number }> {
    const user = await User.findByPk(userId);

    if (!user) {
        throw new Error('User not found');
    }

    const key = await user.getKey('google');
    const refreshToken = key?.refresh_key;

    if (!refreshToken) {
        throw new Error('No refresh token available for this user');
    }

    const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || process.env.GOOGLECLIENTID;
    const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || process.env.GOOGLECLIENTSECRET;

    if (!CLIENT_ID || !CLIENT_SECRET) {
        throw new Error('Missing Google OAuth client credentials');
    }

    const resp = await axios.post(
        'https://oauth2.googleapis.com/token',
        querystring.stringify({
            grant_type: 'refresh_token',
            refresh_token: refreshToken,
            client_id: CLIENT_ID,
            client_secret: CLIENT_SECRET
        }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );

    const accessToken = resp.data.access_token as string;
    const expiresIn = (resp.data.expires_in as number) ?? 3600;

    if (!accessToken) {
        throw new Error('Failed to refresh Google access token');
    }

    await user.updateKeys('google', {
        api_key: accessToken,
        refresh_key: refreshToken,
        expires_in: expiresIn
    });

    return { accessToken, expiresIn };
}

export async function getValidAccessToken(userId: number): Promise<string> {
    const key = await getGoogleKey(userId);
    const now = Date.now();
    const expiresAt = key?.expires_at ? new Date(key.expires_at).getTime() : 0;

    if (key?.api_key && expiresAt - now > 60_000) {
        return key.api_key;
    }
    const { accessToken } = await refreshAccessToken(userId);

    return accessToken;
}

export async function gmailSendMail(payload: ReactionPayload<GmailSendMailPayload>): Promise<any> {
    const key = await getGoogleKey(payload.user_id);

    if (!key) {
        console.log('Cannot get Google key');
        return null;
    }

    const { to, subject, body, from } = payload.payload;
    if (!to || !subject || !body) throw new Error('Missing required fields: to, subject, or body');

    const fromEmail = from ?? 'unknown';
    const raw = encodeMail(fromEmail, to, subject, body);

    let accessToken = await getValidAccessToken(payload.user_id);

    try {
        const res = await axios.post(
            'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
            { raw },
            { headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' } }
        );
        return res.data;
    } catch (err: any) {
        if (err.response?.status === 401) {
            const refreshed = await refreshAccessToken(payload.user_id);
            accessToken = refreshed.accessToken;

            const retry = await axios.post(
                'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
                { raw },
                { headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' } }
            );
            return retry.data;
        }
        throw err;
    }
}
