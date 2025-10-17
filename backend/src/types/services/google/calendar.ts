// Google Calendar
export interface GoogleCalendarCreateEventPayload {
    summary: string;
    description?: string;
    start: string;
    end: string;
    location?: string;
};

export interface GoogleCalendarCreateEventResult {
    id: string;
    htmlLink: string;
};

export interface GoogleCalendarEventObject {
    id: string;
    summary?: string;
    description?: string;
    location?: string;
    start: {
        dateTime: Date;
    };
    end: {
        dateTime: Date;
    };
};

export interface GoogleCalendarUpcomingEventPayload {
    summary_contains?: string;
    location?: string;
};

export interface GoogleCalendarUpcomingEventResult {
    summary?: string;
    description?: string;
    start: string;
    end: string;
    location?: string;
};
