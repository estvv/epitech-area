// Types
import { cronHook } from '@/hooker/hooks/cron.js';

export const hooksHandler: Record<string, (payload: any, ...args: any[]) => boolean> = {
    cron: cronHook
};

export function isHookTriggered(action_code: string, payload: any, ...args: any[]): boolean {
    const hook = hooksHandler[action_code];

    if (!hook) {
        console.warn("Can't trigger this action because there is no hooks linked to it.");
        return false;
    }
    return hook(payload, ...args);
}
