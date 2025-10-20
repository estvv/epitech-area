import { processArea } from '@/engine/watcher/core.js';
import { initDb, initRedis } from '@/app/connexion.js';

// Utils
import { findActiveAreas } from '@/utils/schemas.js';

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
            await processArea(area, redis);
        }

        // eslint-disable-next-line no-promise-executor-return
        await new Promise(resolve => setTimeout(resolve, POLL_MS));
    }
}

startWatcher().catch(err => {
    console.error('Watcher crashed', err);
    process.exit(1);
});

export default startWatcher;
