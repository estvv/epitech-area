// Notify
export interface NotifyObject {
    data: {
        id: string;
        time: number;
        expires: number;
        event: string;
        topic: string;
        title: string;
        message: string;
        priority: 5;
    };
};

export interface NotifyPayload {
    topic: string;
    title: string;
    message: string;
    priority: number;
};

export interface NotifyResult {
    message: string;
};
