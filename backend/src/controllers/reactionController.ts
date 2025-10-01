import { Ajv } from 'ajv';
import { createClient } from 'redis';
import models from '../models/index.js';

const ajv = new Ajv({ allErrors: true, strict: false });

export async function reactionTrigger(req: any, res: any) {
    const reactionId = Number(req.params.reactionId);

    if (!reactionId) {
        return res.status(400).json({ error: 'Invalid reactionId' });
    }

    const reaction = await models.Reaction.findByPk(reactionId);

    if (!reaction) {
        return res.status(404).json({ error: 'Reaction not found' });
    }

    const reactionCode = reaction.get('reaction_code') as string;
    // eslint-disable-next-line
    const configPayload = reaction.get('payload') as any;
    const areaId = reaction.get('area_id') as number;
    const body = req.body ?? {};
    const runtime = body.payload ?? body ?? {};

    const cat = await models.ReactionCatalog.findOne({ where: { code: reactionCode } });
    const schema = cat?.get('payload_schema');

    if (schema) {
        const validate = ajv.compile(schema as any);

        if (!validate(runtime)) {
            return res.status(400).json({ error: 'Invalid reaction payload', details: validate.errors });
        }
    }

    const evt = { reactionId, reactionCode, areaId, payload: runtime };
    const redis = createClient({ url: process.env.REDIS_URL });
    await redis.connect();
    await redis.lPush('event_queue', JSON.stringify(evt));
    await redis.quit();

    return res.status(202).json({ ok: true, queued: evt });
}

export default reactionTrigger;
