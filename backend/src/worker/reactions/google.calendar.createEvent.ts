import axios from 'axios';

// Types
import { ReactionPayload } from '@/types/reaction/reaction.js';
import { GoogleCalendarCreateEventPayload, GoogleCalendarCreateEventResult } from '@/types/services/google/calendar.js';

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

export async function googleCalendarAddEvent(
    payload: ReactionPayload<GoogleCalendarCreateEventPayload>
): Promise<GoogleCalendarCreateEventResult | null> {
    const key = await getGoogleKey(payload.user_id);

    if (!key) {
        console.log('Cannot get Google key');
        return null;
    }

    const { summary, description, start, end, location } = payload.payload;

    if (!summary || !start || !end) {
        throw new Error('Missing required fields: summary, start, or end');
    }

    const accessToken = await refreshGoogleAccessToken(payload.user_id);

    const { data: userInfo } = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` }
    });
    console.log('Creating event for Google account:', userInfo.email);

    const event = {
        summary,
        description,
        location,
        start: {
            dateTime: start,
            timeZone: 'Europe/Paris'
        },
        end: {
            dateTime: end,
            timeZone: 'Europe/Paris'
        }
    };

    try {
        const response = await axios.post('https://www.googleapis.com/calendar/v3/calendars/primary/events', event, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        });

        return {
            id: response.data.id,
            htmlLink: response.data.htmlLink
        };
    } catch (err: unknown) {
        if (err instanceof Error) {
            console.error('Failed to create Google Calendar event:', err.message);
        } else {
            console.error('Failed to create Google Calendar event', err);
        }
        return null;
    }
}

export default googleCalendarAddEvent;
