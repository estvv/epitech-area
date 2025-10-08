import axios from 'axios';
import type { ReactionPayload } from '../../types/reactions.js';
import Key from '../../models/key.js';
import User from '../../models/user.js';
import refreshGoogleAccessToken from '../../utils/googleRefresh.js';
import { GoogleCalendarEventPayload, GoogleCalendarEventResult, GoogleCalendarPermissionsPayload, GoogleCalendarPermissionsResult } from '../../types/services.js';

async function getGoogleKey(userId: number): Promise<Key | null> {
    const user = await User.findByPk(userId);

    if (!user) {
        return null;
    }
    return await user.getKey('google');
}

export async function googleCalendarChangePermissions(payload: ReactionPayload<GoogleCalendarPermissionsPayload>): Promise<GoogleCalendarPermissionsResult | null> {
    const key = await getGoogleKey(payload.user_id);

    if (!key) {
        console.log('Cannot get Google key');
        return null;
    }

    const { calendarId, targetEmail, newRole } = payload.payload;

    if (!calendarId || !targetEmail || !newRole) {
        throw new Error('Missing required fields: calendarId, targetUser, or newPermission');
    }

    const accessToken = await refreshGoogleAccessToken(payload.user_id);
    const permission = {
        "scope": {
            "type": "user",
            "value": targetEmail
        },
        "role": newRole
    }

    try {
        await axios.post(`https://www.googleapis.com/calendar/v3/calendars/${calendarId}/acl`, permission, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        });
        return { calendarId, targetEmail, newRole };
    } catch (err: any) {
        console.error('Failed to change calendar permissions:', err.response?.data || err.message);
        return null
    }
}

export async function googleCalendarAddEvent(payload: ReactionPayload<GoogleCalendarEventPayload>): Promise<GoogleCalendarEventResult | null> {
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
    console.log('→ Creating event for Google account:', userInfo.email);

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
    } catch (err: any) {
        console.error('Failed to create Google Calendar event:', err.response?.data || err.message);
        return null;
    }
}

export default googleCalendarAddEvent;
