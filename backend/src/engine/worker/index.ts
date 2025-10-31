import { processEvent } from '@/engine/worker/core.js';
import { initDb, initRedis } from '@/app/connexion.js';

export async function runWorker() {
    await initDb();
    const redis = await initRedis();

    console.log('Worker running.');

    // eslint-disable-next-line no-constant-condition
    while (true) {
        const event = await redis.brpop('event_queue', 0);

        if (!event?.[1]?.toString()) {
            continue;
        }

        let evt;

        try {
            evt = JSON.parse(event[1].toString());
        } catch {
            console.warn('Invalid JSON, skipping');
            continue;
        }

        await processEvent(evt);
    }
}

runWorker().catch(err => {
    console.error('Worker crashed', err);
    process.exit(1);
});

export default runWorker;
