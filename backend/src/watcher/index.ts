import { getHandler, actionHandlers } from '@/watcher/handler.js';
import { initDb, initRedis } from '@/app/connexion.js';

// Types
import { ActionPayload } from '@/types/action/action.js';

// Utils
import { getActionSchema, findActiveAreas, findActionsByArea, validatePayload, applyDefaults } from '@/utils/schemas.js';

const POLL_MS = 5000;

export async function startWatcher() {
    await initDb();
    const redis = await initRedis();

    console.log('Watcher running.');

    // eslint-disable-next-line no-constant-condition
    while (true) {
        const areas = await findActiveAreas();

        // eslint-disable-next-line no-restricted-syntax
        for (const area of areas) {
            if (area.is_enabled === false) {
                continue;
            }
            const area_id = area.get('id') as number;
            const user_id = area.get('user_id') as number;

            const actions = await findActionsByArea(area_id);

            // eslint-disable-next-line no-restricted-syntax
            for (const act of actions) {
                const action_code = act.get('action_code') as string;
                const payload = act.get('payload') as unknown;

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
                const actionPayload: ActionPayload<any> = { area_id, action_code, user_id, payload: payload_updated };

                const evt = await handler(actionPayload);

                if (evt) {
                    await redis.lPush('event_queue', JSON.stringify(evt));
                    console.log('Watcher: pushed', action_code, 'for area', area_id, 'With payload', payload);
                }
            }
        }

        await new Promise<void>(resolve => {
            setTimeout(resolve, POLL_MS);
        });
    }
}

startWatcher().catch(err => {
    console.error('Watcher crashed', err);
    process.exit(1);
});

export default startWatcher;
