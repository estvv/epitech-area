// Types
import { ActionPayload } from '@/types/action/action.js';
import { GoogleCalendarUpcomingEventPayload, GoogleCalendarEventObject } from '@/types/services/google/calendar.js';

export function googleCalendarUpcomingEventHook(
    payload: ActionPayload<GoogleCalendarUpcomingEventPayload>,
    cache: Map<number, string>,
    events: Array<GoogleCalendarEventObject>
): boolean {
    if (events.length === 0) {
        return false;
    }

    const matchingEvent = events.find((event: any) => {
        const summaryMatch = payload.payload.summary_contains
            ? event.summary?.toLowerCase().includes(payload.payload.summary_contains.toLowerCase())
            : true;
        const locationMatch = payload.payload.location ? event.location?.toLowerCase().includes(payload.payload.location.toLowerCase()) : true;

        return summaryMatch && locationMatch;
    });

    if (!matchingEvent || cache.get(payload.area_id) === matchingEvent.id) {
        return false;
    }

    return false;
}

export default googleCalendarUpcomingEventHook;
