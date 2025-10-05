import { findActiveAreas, findActionsByArea } from './utils.js';
import { actionHandlers } from './actions/index.js';
import { initDb, initRedis } from '../app/connexion.js';
import { ActionPayload } from '../types/events.js';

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
            const area_id = area.get('id') as number;
            const user_id = area.get('user_id') as number;

            const actions = await findActionsByArea(area_id);

            // eslint-disable-next-line no-restricted-syntax
            for (const act of actions) {
                const action_code = act.get('action_code') as string;
                const payload = act.get('payload') as any;

                const handler = actionHandlers[action_code];

                if (!handler) {
                    continue;
                }

                const actionPayload: ActionPayload = { area_id, action_code, user_id, payload };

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
