// Notify
export interface NotifyPayload {
    topic: string;
    title: string;
    message: string;
    priority: number;
}

export interface NotifyResult {
    message: string;
}
