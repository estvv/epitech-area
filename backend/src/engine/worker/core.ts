import { reactionHandlers, getHandler } from '@/engine/worker/handler.js';

// Types
import { JsonValue } from '@/types/json.js';
import { ActionResult } from '@/types/action/action.js';
import { ReactionPayload } from '@/types/reaction/reaction.js';

// Models
import Area from '@/models/area.js';

// Utils
import { isJsonValue, ensureJsonObject } from '@/utils/jsonChecking.js';
import { replacePlaceholders } from '@/utils/replaceVariables.js';
import { getReactionSchema, validatePayload, findReactionsByArea } from '@/utils/schemas.js';

export async function processEvent(evt: ActionResult<JsonValue>) {
    const reaction = await findReactionsByArea(evt.area_id);

    if (!reaction) {
        return null;
    }

    const reaction_code = reaction.get('reaction_code') as string;
    const payload = reaction.get('payload');

    if (!isJsonValue(payload)) {
        return null;
    }

    if (!(reaction_code in reactionHandlers)) {
        console.error(`Unknown reaction_code: ${reaction_code}`);
        return null;
    }

    const handler = getHandler(reaction_code as keyof typeof reactionHandlers);
    if (!handler) {
        return null;
    }

    const schema = await getReactionSchema(reaction_code);
    if (!schema) {
        return null;
    }

    const { ok, errors } = validatePayload(schema, payload);
    if (!ok) {
        console.error('Payload error:', errors);
        return null;
    }

    const area = await Area.findByPk(evt.area_id);
    if (!area) {
        return null;
    }

    const resultObject = ensureJsonObject(evt.result);
    const payload_updated = replacePlaceholders(payload, resultObject);
    const reactionPayload = {
        area_id: evt.area_id,
        reaction_code,
        user_id: area.user_id,
        payload: payload_updated
    };

    return handler(reactionPayload as ReactionPayload<any>);
}

export default processEvent;
