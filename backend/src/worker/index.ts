import { reactionHandlers, getHandler } from '@/worker/handler.js';
import { initDb, initRedis } from '@/app/connexion.js';

// Types
import { ActionResult } from '@/types/action/action.js';
import { ReactionPayload } from '@/types/reaction/reaction.js';
import { JsonValue } from '@/types/json.js';

// Models
import Area from '@/models/area.js';

// Utils
import { isJsonValue, ensureJsonObject } from '@/utils/jsonChecking.js';
import { replacePlaceholders } from '@/utils/replaceVariables.js';
import { getReactionSchema, findReactionsByArea, validatePayload } from '@/utils/schemas.js';

export async function runWorker() {
    await initDb();
    const redis = await initRedis();

    console.log('Worker running.');

    // eslint-disable-next-line no-constant-condition
    while (true) {
        const event = await redis.brPop('event_queue', 0);

        if (!event || !event.element?.toString()) {
            continue;
        }

        const eventStr = event.element.toString();

        console.log('Got event:', JSON.parse(eventStr));

        let evt: ActionResult<JsonValue>;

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
        const payload = reaction.get('payload');

        if (!isJsonValue(payload)) {
            console.warn('Payload is not valid JSON, skipping', payload);
            continue;
        }

        if (!(reaction_code in reactionHandlers)) {
            console.error(`Unknown reaction_code: ${reaction_code}`);
            continue;
        }

        const handler = getHandler(reaction_code as keyof typeof reactionHandlers);

        if (!handler) {
            console.error(`Can't find an Handler for ${reaction_code}`);
            continue;
        }

        const schema = await getReactionSchema(reaction_code);

        if (!schema) {
            console.error(`Can't find a payload for ${reaction_code}`);
            continue;
        }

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

        const resultObject = ensureJsonObject(evt.result);
        const payload_updated = replacePlaceholders(payload, resultObject);

        console.log('Payload updated', payload_updated);

        const reactionPayload: ReactionPayload<any> = { area_id: evt.area_id, reaction_code, user_id: area.user_id, payload: payload_updated };

        await handler(reactionPayload);
    }
}

runWorker().catch(err => {
    console.error('Worker crashed', err);
    process.exit(1);
});

export default runWorker;
