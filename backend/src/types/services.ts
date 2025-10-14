import { NextFunction, Request, Response } from 'express';

export interface IService {
    login(req: Request, res: Response, next?: NextFunction): Promise<void>;
    logout(req: Request, res: Response): Promise<void>;
    callback(req: Request, res: Response): Promise<void>;
    refreshToken(req: Request, res: Response): Promise<void>;
}

// Google
export type GmailSendMailPayload = {
    from?: string;
    to: string;
    subject?: string;
    body?: string;
};

export type GmailSendMailResult = {
    to: string;
    subject: string;
    body: string;
};

export type GmailNewMailPayload = {
    from?: string;
    subject_contains?: string;
    body_contains?: string;
    mark_as_read?: boolean;
};

export type GmailNewMailResult = {
    from: string;
    subject: string;
    body: string;
};

export type GmailMessage = {
    id: string;
    threadId: string;
    internalDate?: string;
    payload?: {
        headers?: Array<{ name: string; value: string }>;
    };
    snippet?: string;
};

export interface GoogleCalendarEventPayload {
    summary: string;
    description?: string;
    start: string;
    end: string;
    location?: string;
}

export interface GoogleCalendarEventResult {
    id: string;
    htmlLink: any;
}

export interface GoogleTaskPayload {
    title: string;
    due_date?: string;
    notes?: string;
}

export interface GoogleTaskResult {
    title: string;
    due_date: string;
    web_link: string;
}

// OpenWeather
export type OpenweatherPayload = {
    city: string;
    country: string;
    timestamp?: string;
};

export type OpenweatherResult = {
    city: string;
    country: string;
    precipitation: boolean;
};

// Discord
export type DiscordSendMessagePayload = {
    url: string;
    content: string;
};

export type DiscordSendMessageResult = {
    url: string;
    content: string;
};

// Spotify
export interface SpotifyPlaySongPayload {
    artist: string;
    track: string;
}

export interface SpotifyPlaySongResult {
    artist: string;
    track: string;
    track_uri: string;
    web_link: string;
}

// Cron
export interface CronPayload {
    minute: number;
    hour?: number;
    day?: number;
}

export interface CronResult {
    executed_at: number;
}
