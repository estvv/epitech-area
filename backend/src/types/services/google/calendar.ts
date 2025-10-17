// Google Calendar
export interface GoogleCalendarEventPayload {
    summary: string;
    description?: string;
    start: string;
    end: string;
    location?: string;
}

export interface GoogleCalendarEventResult {
    id: string;
    htmlLink: string;
}
