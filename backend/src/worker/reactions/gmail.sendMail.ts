import axios from 'axios';

// Types
import { ReactionPayload } from '@/types/reaction/reaction.js';
import { GmailSendMailPayload, GmailSendMailResult } from '@/types/services/google/mail.js';

// Models
import Key from '@/models/key.js';
import User from '@/models/user.js';

// Utils
import refreshGoogleAccessToken from '@/utils/googleRefresh.js';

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

export async function gmailSendMail(payload: ReactionPayload<GmailSendMailPayload>): Promise<GmailSendMailResult | null> {
    const key = await getGoogleKey(payload.user_id);

    if (!key) {
        console.log('Cannot get Google key');
        return null;
    }

    const { to, subject, body, from } = payload.payload;

    if (!to || !subject || !body) {
        throw new Error('Missing required fields: to, subject, or body');
    }

    const fromEmail = from ?? 'unknown';
    const raw = encodeMail(fromEmail, to, subject, body);

    const accessToken = await refreshGoogleAccessToken(payload.user_id);

    try {
        await axios.post(
            'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
            { raw },
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return { to, subject, body };
    } catch (err: unknown) {
        if (err instanceof Error) {
            console.error('Failed to send Gmail message:', err.message);
        } else {
            console.error('Failed to send Gmail message', err);
        }
        return null;
    }
}

export default gmailSendMail;
