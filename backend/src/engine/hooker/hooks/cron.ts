// Types
import { ActionPayload } from '@/types/action/action.js';
import { CronPayload } from '@/types/services/cron.js';

export function cronHook(payload: ActionPayload<CronPayload>, cache: Map<number, number>): boolean {
    const { minute } = payload.payload;
    const hour = payload.payload.hour ?? null;
    const day = payload.payload.day ?? null;
    const now: Date = new Date();

    if (now.getMinutes() !== minute || (hour !== null && now.getHours() !== hour) || (day !== null && now.getDay() !== day)) {
        return false;
    }

    const currentMinute = now.getMinutes() + now.getHours() * 60 + now.getDay() * 24 * 60;
    const lastMinute = cache.get(payload.area_id);

    if (lastMinute === currentMinute) {
        return false;
    }

    return true;
}

export default cronHook;
