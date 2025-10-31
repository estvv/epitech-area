// Cron
export type CronPayload = {
    minute: number;
    hour?: number;
    day?: number;
};

export type CronResult = {
    executed_at: number;
};
