import axios from 'axios';
import type { ActionPayload } from '../../types/actions.js';
import User from '../../models/user.js';
import Key from '../../models/key.js';
import refreshGoogleAccessToken from '../../utils/googleRefresh.js';
import { GmailNewMailPayload, GmailNewMailResult, GmailMessage } from '../../types/services.js';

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

    const accessToken = await refreshGoogleAccessToken(payload.user_id);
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
