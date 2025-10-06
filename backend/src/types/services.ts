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
    only_unread?: boolean;
    from?: string;
    subject_contains?: string;
    body_contains?: string;
    has_attachment?: boolean;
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

