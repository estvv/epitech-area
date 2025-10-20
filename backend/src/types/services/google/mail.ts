// Gmail
export type GmailObject = {
    id: number;
};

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
