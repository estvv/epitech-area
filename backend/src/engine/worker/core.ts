import { reactionHandlers, getHandler } from '@/engine/worker/handler.js';

// Types
import { JsonValue } from '@/types/json.js';
import { ActionResult } from '@/types/action/action.js';
import { ReactionPayload } from '@/types/reaction/reaction.js';

// Models
import Area from '@/models/area.js';
import Reaction from '@/models/reaction.js';

// Utils
import { isJsonValue, ensureJsonObject } from '@/utils/jsonChecking.js';
import { replacePlaceholders } from '@/utils/replaceVariables.js';
import { getReactionSchema, validatePayload, findReactionsByArea, findLinksByArea } from '@/utils/schemas.js';

async function triggerReaction(area: Area, reaction_id: number, event: ActionResult<JsonValue>, reactions_map: Map<number, Reaction>) {
    const reaction = reactions_map.get(reaction_id);
    if (!reaction) {
        return;
    }

    const reaction_code = reaction.get('reaction_code');
    const payload = reaction.get('payload');

    if (!isJsonValue(payload)) {
        return;
    }
    if (!(reaction_code in reactionHandlers)) {
        console.error(`Unknown reaction_code: ${reaction_code}`);
        return;
    }

    const handler = getHandler(reaction_code as keyof typeof reactionHandlers);
    if (!handler) {
        return;
    }

    const schema = await getReactionSchema(reaction_code);
    if (!schema) {
        return;
    }

    const { ok, errors } = validatePayload(schema, payload);
    if (!ok) {
        console.error('Payload error:', errors);
        return;
    }
    const links = await findLinksByArea(event.area_id);
    if (!links) {
        return null;
    }

    const resultObject = ensureJsonObject(event.result);
    const payload_updated = replacePlaceholders(payload, resultObject);

    const reactionPayload: ReactionPayload<any> = {
        area_id: event.area_id,
        reaction_code,
        user_id: area.user_id,
        payload: payload_updated
    };

    await handler(reactionPayload);

    const relatedLinks = links.reactions.filter(l => l.from_reaction_id === reaction_id);

    // eslint-disable-next-line no-restricted-syntax
    for (const link of relatedLinks) {
        // eslint-disable-next-line no-restricted-syntax
        for (const next_reaction_id of link.to_reaction_ids || []) {
            await triggerReaction(area, next_reaction_id, event, reactions_map);
        }
    }
}

export async function processEvent(event: ActionResult<JsonValue>) {
    const area = await Area.findByPk(event.area_id);
    if (!area) {
        return null;
    }

    const reactions = await findReactionsByArea(event.area_id);
    if (!reactions) {
        return null;
    }

    const reactionsMap = new Map(reactions.map(r => [r.id, r]));
    const targetReactions = event.link_target?.reaction_id ? [event.link_target.reaction_id] : reactions.map(r => r.id);

    // eslint-disable-next-line no-restricted-syntax
    for (const reactionId of targetReactions) {
        await triggerReaction(area, reactionId, event, reactionsMap);
    }

    return true;
}

export default processEvent;
