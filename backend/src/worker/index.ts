import popEvent from './queue.js';
import { getReactionSchema, findReactionsByArea, validatePayload } from '../utils/schemas.js';
import { reactionHandlers } from './handler.js';
import type { ReactionPayload } from '../types/reactions.js';
import type { ActionResult } from '../types/actions.js';
import { initDb, initRedis } from '../app/connexion.js';
import Area from '../models/area.js';
import replacePlaceholders from '../utils/replaceVariables.js';

export async function runWorker() {
    await initDb();
    const redis = await initRedis();

    console.log('Worker running.');

    // eslint-disable-next-line no-constant-condition
    while (true) {
        const eventStr = await popEvent(redis);

        if (!eventStr) {
            continue;
        }

        console.log('Got event:', JSON.parse(eventStr));

        let evt: ActionResult;

        try {
            evt = JSON.parse(eventStr);
        } catch {
            console.warn('Invalid JSON, skipping');
            continue;
        }

        const reaction = await findReactionsByArea(evt.area_id);
        if (!reaction) {
            console.warn('No reaction found for area', evt.area_id);
            continue;
        }

        const reaction_code = reaction.get('reaction_code') as string;
        const payload = reaction.get('payload') as any;
        const handler = reactionHandlers[reaction_code];

        if (!handler) {
            console.warn('Unknown reaction code:', reaction_code);
            continue;
        }

        const schema = await getReactionSchema(reaction_code);
        const { ok, errors } = validatePayload(schema, payload);

        if (!ok) {
            console.warn('Payload invalid for', reaction_code, errors);
            continue;
        }

        const area = await Area.findByPk(evt.area_id);
        if (!area) {
            console.warn('Area not found for id', evt.area_id);
            continue;
        }

        console.log('Executing reaction', reaction_code, 'for area', evt.area_id);
        console.log('Payload unchanged:', payload);

        const payload_updated = replacePlaceholders(payload, evt.result);

        console.log('Payload updated', payload_updated);

        const reactionPayload: ReactionPayload = { area_id: evt.area_id, reaction_code, user_id: area.user_id, payload: payload_updated };

        await handler(reactionPayload);
    }
}

runWorker().catch(err => {
    console.error('Worker crashed', err);
    process.exit(1);
});

export default runWorker;
