import axios from 'axios';

// Types
import { ActionPayload } from '@/types/action/action.js';
import { GmailNewMailPayload, GmailNewMailResult, GmailMessage, GmailObject } from '@/types/services/google/mail.js';

// Models
import User from '@/models/user.js';
import Key from '@/models/key.js';

// Utils
import refreshGoogleAccessToken from '@/utils/googleRefresh.js';

const globalSeen = new Set<string>();
const seenCache = new Map<string, string>();

function mailMatchesSchema(mail: GmailNewMailResult, schema: GmailNewMailPayload): boolean {
    if (schema.from && !mail.from.includes(schema.from)) {
        return false;
    }
    if (schema.subject_contains && !mail.subject.includes(schema.subject_contains)) {
        return false;
    }
    if (schema.body_contains && !mail.body.includes(schema.body_contains)) {
        return false;
    }
    return true;
}

async function modifyMessageReadStatus(accessToken: string, messageId: string) {
    await axios.post(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}/modify`,
        { removeLabelIds: ['UNREAD'] },
        { headers: { Authorization: `Bearer ${accessToken}` } }
    );
}

async function getGoogleKey(userId: number): Promise<Key | null> {
    const user = await User.findByPk(userId);

    if (!user) {
        return null;
    }
    return user.getKey('google');
}

function buildQuery(payload: GmailNewMailPayload): string {
    const parts: string[] = [];

    parts.push('is:unread');
    if (payload.from && payload.from.trim().length > 0) {
        parts.push(`from:${payload.from}`);
    }
    if (payload.subject_contains && payload.subject_contains.trim().length > 0) {
        parts.push(`subject:${payload.subject_contains}`);
    }
    if (payload.body_contains && payload.body_contains.trim().length > 0) {
        parts.push(`"${payload.body_contains}"`);
    }
    return parts.join(' ').trim();
}

function header(headers: Array<{ name: string; value: string }> | undefined, key: string): string | undefined {
    const headerValue = headers?.find(h => h.name.toLowerCase() === key.toLowerCase());

    return headerValue?.value;
}

async function gmailListIds(accessToken: string, query: string): Promise<Array<string>> {
    try {
        const params: Record<string, string> = { maxResults: '5' };

        if (query) {
            params.q = query;
        }

        const res = await axios.get('https://gmail.googleapis.com/gmail/v1/users/me/messages', {
            headers: { Authorization: `Bearer ${accessToken}` },
            params
        });

        return (res.data.messages ?? []).map((m: GmailObject) => m.id);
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

    console.log("newmail");

    if (!key) {
        return null;
    }

    const accessToken = await refreshGoogleAccessToken(payload.user_id);
    const query = buildQuery(payload.payload);
    const ids = await gmailListIds(accessToken, query);

    if (!ids.length) {
        return null;
    }

    if (payload.payload.mark_as_read === undefined) {
        // eslint-disable-next-line no-param-reassign
        payload.payload.mark_as_read = false;
    }

    let firstMail: GmailNewMailResult | null = null;
    const cacheKey = `${payload.user_id}:${payload.area_id}`;

    // eslint-disable-next-line no-restricted-syntax
    for (const id of ids) {
        if (globalSeen.has(id)) {
            continue;
        }

        const lastSeenId = seenCache.get(cacheKey);
        if (lastSeenId === id) {
            continue;
        }

        const msg = await gmailGet(accessToken, id);
        if (!msg) {
            continue;
        }

        const mail: GmailNewMailResult = {
            from: header(msg.payload?.headers, 'From') || 'Unknown',
            subject: header(msg.payload?.headers, 'Subject') || 'Empty',
            body: msg.snippet || 'Empty'
        };

        if (!mailMatchesSchema(mail, payload.payload)) {
            continue;
        }

        seenCache.set(cacheKey, id);
        globalSeen.add(id);

        if (payload.payload.mark_as_read !== false) {
            await modifyMessageReadStatus(accessToken, id);
        }

        firstMail = mail;
        break;
    }

    return firstMail;
}
