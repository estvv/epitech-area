// Types
import { ActionPayload } from '@/types/action/action.js';
import { CronPayload, CronResult } from '@/types/services/cron.js';

// Hooks
import { isHookTriggered } from '@/hooker/triggers.js';

const lastExecution = new Map<number, number>();

export async function cronAction(payload: ActionPayload<CronPayload>): Promise<CronResult | null> {
    const { area_id } = payload;

    if (!isHookTriggered(payload.action_code, payload.payload, lastExecution)) {
        return null;
    }

    const now: Date = new Date();

    lastExecution.set(area_id, now.getMinutes());

    const result: CronResult = {
        executed_at: now.getTime()
    };

    console.log(`Executed for area ${area_id} at ${now.toISOString()}`);
    return result;
}

export default cronAction;
