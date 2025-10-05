import axios from 'axios';
import type { ActionPayload } from '../../types/events.js';
import User from '../../models/user.js';
import Key from '../../models/key.js';
import GoogleService from '../../controllers/services/googleServiceController.js';

export type GmailNewMailPayload = {
    only_unread?: boolean;
    from?: string;
    subject_contains?: string;
    body_contains?: string;
    has_attachment?: boolean;
    mark_as_read?: boolean;
};

export type GmailNewMailResult = {
    from: string;
    subject: string;
    body: string;
};

type GmailMessage = {
    id: string;
    threadId: string;
    internalDate?: string;
    payload?: {
        headers?: Array<{ name: string; value: string }>;
    };
    snippet?: string;
};

const seenCache = new Set<string>();

async function getGoogleKey(userId: number): Promise<Key | null> {
    const user = await User.findByPk(userId);

    if (!user) {
        return null;
    }
    return user.getKey('google');
}

function buildQuery(payload: any): string {
    const parts: string[] = [];

    if (payload?.only_unread !== false) {
        parts.push('is:unread');
    }
    if (payload?.from) {
        parts.push(`from:${payload.from}`);
    }
    if (payload?.subjectContains) {
        parts.push(`subject:${JSON.stringify(payload.subjectContains)}`);
    }
    if (payload?.label) {
        parts.push(`label:${JSON.stringify(payload.label)}`);
    }
    return parts.join(' ').trim();
}

function header(headers: Array<{ name: string; value: string }> | undefined, key: string): string | undefined {
    const rdm = headers?.find(h => h.name.toLowerCase() === key.toLowerCase());

    return rdm?.value;
}

const googleService = new GoogleService();

async function refreshIfNeeded(key: Key, userId: number): Promise<string> {
    const now = Date.now();
    const expiresAt = key.expires_at ? new Date(key.expires_at).getTime() : 0;

    if (key.api_key && expiresAt - now > 60_000) {
        return key.api_key;
    }

    const user = await User.findByPk(userId);
    if (!user) {
        throw new Error('User not found');
    }

    const userKey = await user.getKey('google');
    if (!userKey || !userKey.refresh_key) {
        throw new Error('No refresh token available for this user');
    }

    try {
        const fakeReq: any = { user };
        let capturedData = { access_token: '', expires_in: 0 };

        const fakeRes: any = {
            status: () => fakeRes,
            json: (data: any) => {
                capturedData = data;
                return data;
            }
        };

        await googleService.refreshToken(fakeReq, fakeRes);

        if (!capturedData?.access_token) {
            throw new Error('Failed to get access token from GoogleService');
        }
        // eslint-disable-next-line no-param-reassign
        key.api_key = capturedData.access_token;
        // eslint-disable-next-line no-param-reassign
        key.expires_at = new Date(Date.now() + (capturedData.expires_in ?? 3600) * 1000);
        await key.save();

        return key.api_key;
    } catch (err) {
        console.error('Failed to refresh Google token', err);
        throw err;
    }
}

async function gmailListIds(accessToken: string, q: string): Promise<string[]> {
    try {
        const params: Record<string, string> = { maxResults: '5' };
        if (q) params.q = q;

        const res = await axios.get('https://gmail.googleapis.com/gmail/v1/users/me/messages', {
            headers: { Authorization: `Bearer ${accessToken}` },
            params
        });

        return (res.data.messages ?? []).map((m: any) => m.id);
    } catch (err) {
        console.error('Failed to list Gmail message IDs:', err);
        return [];
    }
}

export async function gmailGet(accessToken: string, id: string): Promise<GmailMessage | null> {
    try {
        const res = await axios.get(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}`, {
            headers: { Authorization: `Bearer ${accessToken}` },
            params: { format: 'metadata', metadataHeaders: ['From', 'Subject'] }
        });

        return res.data as GmailMessage;
    } catch (err) {
        console.error(`Failed to fetch Gmail message ${id}:`, err);
        return null;
    }
}

export async function gmailNewMail(payload: ActionPayload<GmailNewMailPayload>): Promise<GmailNewMailResult | null> {
    const key = await getGoogleKey(payload.user_id);

    if (!key) {
        console.error("Can't find a google key for the user with id", payload.user_id);
        return null;
    }

    const accessToken = await refreshIfNeeded(key, payload.user_id);
    const q = buildQuery(payload.payload);
    const ids = await gmailListIds(accessToken, q);

    if (!ids.length) {
        return null;
    }

    let firstMail: GmailNewMailResult | null = null;

    await Promise.all(
        ids.map(async id => {
            if (firstMail || seenCache.has(id)) {
                return;
            }

            const msg = await gmailGet(accessToken, id);

            if (!msg) {
                return;
            }

            const from = header(msg.payload?.headers, 'From') || 'Unknown';
            const subject = header(msg.payload?.headers, 'Subject') || 'Empty';
            const body = msg.snippet || 'Empty';

            seenCache.add(id);

            firstMail = { from, subject, body };
        })
    );

    return firstMail;
}
