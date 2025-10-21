import { Redis } from 'ioredis';
import { getHandler, actionHandlers } from '@/engine/watcher/handler.js';

// Models
import Area from '@/models/area.js';

// Utils
import { getActionSchema, findActionsByArea, validatePayload, applyDefaults, findLinksByArea } from '@/utils/schemas.js';

// Types
import { LinksActions } from '@/types/links.js';

function transformToMap(data: Array<LinksActions>) {
    const map = new Map<number | null, { to_action_ids: Array<number>; to_reaction_ids: Array<number> }>();

    data.forEach(item => {
        map.set(item.from_action_id, { to_action_ids: item.to_action_ids ?? [], to_reaction_ids: item.to_reaction_ids ?? [] });
    });
    return map;
}

export async function processArea(area: Area, redis: Redis) {
    const area_id = area.get('id');
    const user_id = area.get('user_id');
    const actions = await findActionsByArea(area_id);
    const linksData = await findLinksByArea(area_id);

    if (!linksData) {
        return;
    }

    const actionMap = new Map<number, any>();

    // eslint-disable-next-line no-restricted-syntax
    for (const a of actions) {
        actionMap.set(a.dataValues.id, a.dataValues);
    }

    const links = transformToMap(linksData.dataValues.actions);

    const executedActions = new Set<number>();
    const executedReactions = new Set<number>();

    async function enqueueChildrenFromLink(evt: any, object: { to_action_ids: number[]; to_reaction_ids: number[] }, subQueue: number[]) {
        // eslint-disable-next-line no-restricted-syntax
        for (const reaction_id of object.to_reaction_ids || []) {
            if (executedReactions.has(reaction_id)) {
                continue;
            }
            executedReactions.add(reaction_id);
            const enrichedEvt = { ...evt, link_target: { reaction_id } };
            await redis.lpush('event_queue', JSON.stringify(enrichedEvt));
            console.log(`Watcher: pushed reaction ${reaction_id} for area ${area_id}`);
        }

        // eslint-disable-next-line no-restricted-syntax
        for (const action_id of object.to_action_ids || []) {
            if (executedActions.has(action_id)) {
                continue;
            }
            subQueue.push(action_id);
        }
    }

    async function executeActionById(actionId: number): Promise<any | null> {
        const act = actionMap.get(actionId);
        if (!act) {
            return null;
        }

        const { action_code, payload } = act;

        if (!(action_code in actionHandlers)) {
            console.error(`Unknown action_code: ${action_code}`);
            return null;
        }

        const handler = getHandler(action_code);
        if (!handler) {
            console.error(`Can't find handler for ${action_code}`);
            return null;
        }

        const schema = await getActionSchema(action_code);
        if (!schema) {
            console.error(`No schema for ${action_code}`);
            return null;
        }

        const { ok, errors } = validatePayload(schema, payload);
        if (!ok) {
            console.warn(`Payload invalid for ${action_code}`, errors);
            return null;
        }

        const payload_updated = applyDefaults(schema, payload);
        const actionPayload = { area_id, action_code, user_id, payload: payload_updated };

        try {
            const evt = await handler(actionPayload);
            return evt ?? null;
        } catch (err) {
            console.error(`Handler ${action_code} threw:`, err);
            return null;
        }
    }

    const sub_queue: number[] = [];
    let progress = true;

    while (progress) {
        progress = false;

        while (sub_queue.length > 0) {
            const actionId = sub_queue.shift()!;

            if (executedActions.has(actionId)) {
                continue;
            }

            const evt = await executeActionById(actionId);
            executedActions.add(actionId);

            if (evt) {
                progress = true;
                const outgoingLinks = links.get(actionId) ?? { to_action_ids: [], to_reaction_ids: [] };

                // eslint-disable-next-line no-restricted-syntax
                for (const linkObj of [outgoingLinks]) {
                    await enqueueChildrenFromLink(evt, linkObj, sub_queue);
                }
            }
        }

        // eslint-disable-next-line no-restricted-syntax
        for (const root_id of links.get(null)!.to_action_ids) {
            const root_out = links.get(root_id) ?? { to_action_ids: [], to_reaction_ids: [] };
            let has_new_target = false;

            // eslint-disable-next-line no-restricted-syntax
            for (const linkObj of [root_out]) {
                if ((linkObj.to_action_ids || []).some((aid: number) => !executedActions.has(aid))) {
                    has_new_target = true;
                    break;
                }
                if ((linkObj.to_reaction_ids || []).some((rid: number) => !executedReactions.has(rid))) {
                    has_new_target = true;
                    break;
                }
            }

            if (has_new_target) {
                const event = await executeActionById(root_id);

                if (event) {
                    progress = true;
                    // eslint-disable-next-line no-restricted-syntax
                    for (const linkObj of [root_out]) {
                        await enqueueChildrenFromLink(event, linkObj, sub_queue);
                    }
                }
            }
        }

        if (progress) {
            // eslint-disable-next-line no-promise-executor-return
            await new Promise(resolve => setTimeout(resolve, 5000));
        }
    }
}

export default processArea;
