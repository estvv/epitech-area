// Notify
export type NotifyObject = {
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

export type NotifyPayload = {
    topic: string;
    title: string;
    message: string;
    priority: number;
};

export type NotifyResult = {
    message: string;
};
