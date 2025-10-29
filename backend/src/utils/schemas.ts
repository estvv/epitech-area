import { Ajv } from 'ajv';
import Area from '../models/area.js';
import Action from '../models/action.js';
import Reaction from '../models/reaction.js';
import ActionCatalog from '../models/actionCatalog.js';
import ReactionCatalog from '../models/reactionCatalog.js';

const ajv = new Ajv({ allErrors: true, strict: false });

export function validatePayload(schema: object, data: unknown) {
    if (!schema) {
        return { ok: true };
    }

    const validate = ajv.compile(schema);
    const ok = validate(data);

    return { ok: !!ok, errors: validate.errors };
}

export function applyDefaults(schema: { properties?: Record<string, { default?: unknown }> }, payload: Record<string, unknown>) {
    const result = { ...payload };

    if (schema.properties) {
        // eslint-disable-next-line no-restricted-syntax
        for (const [key, prop] of Object.entries(schema.properties)) {
            if (result[key] === undefined && prop && typeof prop === 'object' && 'default' in prop) {
                result[key] = prop.default;
            }
        }
    }

    return result;
}

export async function findReactionsByArea(areaId: number) {
    return Reaction.findOne({ where: { area_id: areaId } });
}

export async function getReactionSchema(reactionCode: string) {
    const cat = await ReactionCatalog.findOne({ where: { code: reactionCode } });

    return cat?.get('payload_schema');
}

export async function getActionSchema(actionCode: string) {
    const cat = await ActionCatalog.findOne({ where: { code: actionCode } });

    return cat?.get('payload_schema');
}

export async function findActiveAreas() {
    return Area.findAll({ where: { is_enabled: true } });
}

export async function findActionsByArea(areaId: number) {
    return Action.findAll({ where: { area_id: areaId } });
}
