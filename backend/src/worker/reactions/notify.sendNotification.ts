import axios from 'axios';

// Types
import { ReactionPayload } from '@/types/reaction/reaction.js';
import { NotifyPayload, NotifyResult } from '@/types/services/notify.js';

// Models
import User from '@/models/user.js';

export async function sendNotification(payload: ReactionPayload<NotifyPayload>): Promise<NotifyResult | null> {
    const user = await User.findByPk(payload.user_id);

    if (!user) {
        console.log('User not found');
        return null;
    }

    const { topic, title, message, priority } = payload.payload;

    if (!topic) {
        throw new Error('Missing required field: topic');
    }

    const url = `https://ntfy.sh/${encodeURIComponent(topic)}`;

    const notifyBody = message || 'Nouvelle notification';
    const headers: Record<string, string> = {};

    if (title) {
        headers.Title = title;
    }
    if (priority) {
        headers.Priority = priority.toString();
    }

    try {
        const response = await axios.post(url, notifyBody, { headers });

        return {
            message: response.data
        };
    } catch (err: unknown) {
        if (err instanceof Error) {
            console.error('Failed to send ntfy notification:', err.message);
        } else {
            console.error('Failed to send ntfy notification', err);
        }
        return null;
    }
}

export default sendNotification;
