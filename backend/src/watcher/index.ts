import { findActiveAreas, findActionsByArea } from './utils.js';
import { actionHandlers } from './actions/index.js';
import { initDb, initRedis } from '../app/connexion.js';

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
            const areaId = area.get('id') as number;
            const user_id = area.get('user_id') as number;

            const actions = await findActionsByArea(areaId);

            // eslint-disable-next-line no-restricted-syntax
            for (const act of actions) {
                const actionId = act.get('id') as number;
                const actionCode = act.get('action_code') as string;
                const actionPayload = act.get('payload') as any;

                const handler = actionHandlers[actionCode];

                if (!handler) continue;

                const evt = await handler({ areaId, actionId, user_id, actionCode, actionPayload });

                if (evt) {
                    await redis.lPush('event_queue', JSON.stringify(evt));
                    console.log('Watcher: pushed', evt.action_code, 'for area', areaId);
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
