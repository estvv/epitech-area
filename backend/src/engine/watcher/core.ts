import { Redis } from 'ioredis';
import { getHandler, actionHandlers } from '@/engine/watcher/handler.js';

// Models
import Area from '@/models/area.js';

// Utils
import { getActionSchema, findActionsByArea, validatePayload, applyDefaults } from '@/utils/schemas.js';

export async function processArea(area: Area, redis: Redis) {
    if (area.is_enabled === false) {
        return;
    }

    const area_id = area.get('id');
    const user_id = area.get('user_id');
    const actions = await findActionsByArea(area_id);

    // eslint-disable-next-line no-restricted-syntax
    for (const act of actions) {
        const action_code = act.get('action_code');
        const payload = act.get('payload') as Record<string, unknown>;
        const action_id = act.get('id') as number;

        if (!(action_code in actionHandlers)) {
            console.error(`Unknown action_code: ${action_code}`);
            continue;
        }

        const handler = getHandler(action_code as keyof typeof actionHandlers);

        if (!handler) {
            console.error(`Can't find an Handler for ${action_code}`);
            continue;
        }

        const schema = await getActionSchema(action_code);
        if (!schema) {
            console.error(`Can't find a payload for ${action_code}`);
            continue;
        }

        const { ok, errors } = validatePayload(schema, payload);
        if (!ok) {
            console.warn('Payload invalid for', action_code, errors);
            continue;
        }

        const payload_updated = applyDefaults(schema, payload);
        const actionPayload = { area_id, action_code, user_id, payload: payload_updated, action_id };

        // Ensure the payload matches the expected type for the handler
        const evt = await handler(actionPayload as any);

        if (evt) {
            await redis.lpush('event_queue', JSON.stringify(evt));
            console.log('Watcher: pushed', action_code, 'for area', area_id, 'With payload', payload);
        }
    }
}

export default processArea;
