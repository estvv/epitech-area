import axios from 'axios';

// Types
import { ActionPayload } from '@/types/action/action.js';
import {
    GoogleCalendarUpcomingEventPayload,
    GoogleCalendarUpcomingEventResult,
    GoogleCalendarEventObject
} from '@/types/services/google/calendar.js';

// Models
import Key from '@/models/key.js';
import User from '@/models/user.js';

// Utils
import refreshGoogleAccessToken from '@/utils/googleRefresh.js';

const seenCache = new Map<number, string>();

async function getGoogleKey(userId: number): Promise<Key | null> {
    const user = await User.findByPk(userId);

    if (!user) {
        return null;
    }

    return await user.getKey('google');
}

export async function googleCalendarUpcomingEvent(payload: ActionPayload<GoogleCalendarUpcomingEventPayload>): Promise<GoogleCalendarUpcomingEventResult | null> {
    const key = await getGoogleKey(payload.user_id);

    if (!key) {
        console.log('Cannot get Google key');
        return null;
    }

    const accessToken = await refreshGoogleAccessToken(payload.user_id);
    const { summary_contains, location } = payload.payload;

    const now = new Date();
    const tenMinutesLater = new Date(now.getTime() + 10 * 60 * 1000);

    try {
        const response = await axios.get(
            'https://www.googleapis.com/calendar/v3/calendars/primary/events',
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
                params: {
                    timeMin: now.toISOString(),
                    timeMax: tenMinutesLater.toISOString(),
                    singleEvents: true,
                    orderBy: 'startTime',
                },
            }
        );

        const events: Array<GoogleCalendarEventObject> = response.data.items || [];

        if (events.length === 0) {
            return null;
        }

        const matchingEvent = events.find((event: any) => {
            const summaryMatch = summary_contains ? event.summary?.toLowerCase().includes(summary_contains.toLowerCase()) : true;
            const locationMatch = location ? event.location?.toLowerCase().includes(location.toLowerCase()) : true;

            return summaryMatch && locationMatch;
        });

        if (!matchingEvent || seenCache.get(payload.area_id) === matchingEvent.id) {
            return null;
        }

        seenCache.set(payload.area_id, matchingEvent.id);

        // const options = {
        //     year: "numeric",
        //     month: "long",
        //     day: "numeric",
        //     hour: "2-digit",
        //     minute: "2-digit",
        //     timeZoneName: "short"
        // } as const;

        return {
            summary: matchingEvent.summary || 'No title',
            description: matchingEvent.description || 'No description',
            start: matchingEvent.start.dateTime.toString(), //.toLocaleString("fr-FR", options), // TODO améliorer la façon de print les dates jpense)
            end: matchingEvent.end.dateTime.toString(), //.toLocaleString("fr-FR", options),
            location: matchingEvent.location || 'No location',
        };
    } catch (err: unknown) {
        if (err instanceof Error) {
            console.error('Failed to get Google Calendar event:', err.message);
        } else {
            console.error('Failed to get Google Calendar event', err);
        }
        return null;
    }
}

export default googleCalendarUpcomingEvent;
