// Services
import { CronPayload } from '@/types/services/cron.js';

export function cronHook(payload: CronPayload, area_id: number, lastMap: Map<number, number> = new Map()): boolean {
    const { minute, hour = null, day = null } = payload;
    const now: Date = new Date();

    if (now.getMinutes() !== minute || (hour !== null && now.getHours() !== hour) || (day !== null && now.getDay() !== day)) {
        return false;
    }

    if (area_id) {
        const currentMinute = now.getMinutes() + now.getHours() * 60 + now.getDay() * 24 * 60;
        const lastMinute = lastMap.get(area_id);

        if (lastMinute === currentMinute) {
            return false;
        }
    }

    return true;
}

export default cronHook;
