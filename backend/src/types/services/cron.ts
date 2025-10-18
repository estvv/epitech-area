// Cron
export interface CronPayload {
    minute: number;
    hour?: number;
    day?: number;
};

export interface CronResult {
    executed_at: number;
};
