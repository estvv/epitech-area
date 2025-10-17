// Types
import { ActionPayload } from '@/types/action/action.js';
import { CronPayload, CronResult } from '@/types/services/cron.js';

const lastExecution = new Map<number, number>();

export async function cronAction(payload: ActionPayload<CronPayload>): Promise<CronResult | null> {
    const { area_id } = payload;
    const { minute, hour = null, day = null } = payload.payload;

    const now = new Date();

    if (now.getMinutes() !== minute) {
        return null;
    }

    if (hour !== null && now.getHours() !== hour) {
        return null;
    }

    if (day !== null && now.getDay() !== day) {
        return null;
    }

    const currentMinute = now.getMinutes() + now.getHours() * 60 + now.getDay() * 24 * 60;
    const lastMinute = lastExecution.get(area_id);

    if (lastMinute === currentMinute) {
        return null;
    }

    lastExecution.set(area_id, currentMinute);

    const result: CronResult = {
        executed_at: now.getTime()
    };

    console.log(`Executed for area ${area_id} at ${now.toISOString()}`);
    return result;
}

export default cronAction;
