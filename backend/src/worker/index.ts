import popEvent from './queue.js';
import { findReactionsByArea, getReactionSchema } from './utils.js';
import validatePayload from './validate.js';
import { reactionsRegistry } from './reactions/index.js';
import type { ActionEvent } from '../types/events.js';
import { initDb, initRedis } from '../app/connexion.js';
import { isReactionEvent } from '../types/events.js';

const POLL_IDLE_MS = 500;

export async function runWorker() {
    await initDb();
    const redis = await initRedis();

    console.log('Worker running.');

    // eslint-disable-next-line no-constant-condition
    while (true) {
        const eventStr = await popEvent(redis);

        if (!eventStr) {
            await new Promise<void>(resolve => {
                setTimeout(resolve, POLL_IDLE_MS);
            });
            continue;
        }

        console.log('Got event: ', eventStr);

        let evt: ActionEvent;

        try {
            evt = JSON.parse(eventStr);
        } catch {
            console.warn('invalid JSON, skipping');
            continue;
        }

        const reaction = await findReactionsByArea(evt.areaId);
        const reactionCode = reaction?.get('reaction_code') as string;
        const reactionPayload = reaction?.get('payload') as any;
        const handler = reactionsRegistry[reactionCode];

        if (!handler) {
            console.warn('unknown reaction code:', reactionCode);
            continue;
        }

        if (isReactionEvent(evt)) {
            const evtPayload = {
                to: evt.payload.to,
                subject: evt.payload.subject,
                body: evt.payload.body
            };

            const schema = await getReactionSchema(reactionCode);
            const { ok, errors } = validatePayload(schema, evtPayload);

            if (!ok) {
                console.warn('payload invalid for', reactionCode, errors);
                continue;
            }

            console.log('Executing Reaction with payload from a test');

            await handler(evtPayload);
        } else {
            const evtPayload = {
                to: reactionPayload.to,
                subject: reactionPayload.subject,
                body: reactionPayload.body
            };

            const schema = await getReactionSchema(reactionCode);
            const { ok, errors } = validatePayload(schema, evtPayload);

            if (!ok) {
                console.warn('payload invalid for', reactionCode, errors);
                continue;
            }

            console.log('Executing Reaction with payload from the DB');

            await handler(evtPayload);
        }
    }
}

runWorker().catch(err => {
    console.error('Worker crashed', err);
    process.exit(1);
});

export default runWorker;
