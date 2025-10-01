import { createClient } from 'redis';
import models from '../models/index.js';

function matchesFilter(input: any, filter: any): boolean {
    if (!filter || typeof filter !== 'object') {
        return true;
    }

    return Object.entries(filter).every(([k, v]) => {
        if (v === undefined || v === null) return true;
        return input?.[k] === v;
    });
}

export async function actionTriggering(req: any, res: any) {
    const actionId = Number(req.params.actionId);

    if (!actionId) {
        return res.status(400).json({ error: 'Invalid actionId' });
    }

    const action = await models.Action.findByPk(actionId);

    if (!action) {
        return res.status(404).json({ error: 'Action not found' });
    }

    const areaId = action.get('area_id') as number;
    const actionCode = action.get('action_code') as string;
    const actionFilter = (action.get('payload') as any) ?? {};

    const body = req.body ?? {};
    const input = body.payload ?? body ?? {};

    if (!matchesFilter(input, actionFilter)) {
        return res.status(202).json({
            ok: true,
            ignored: true,
            reason: 'input does not match action filter',
            filter: actionFilter
        });
    }

    const evt = {
        actionCode,
        areaId,
        actionId,
        payload: input
    };

    const redis = createClient({ url: process.env.REDIS_URL });
    await redis.connect();
    await redis.lPush('event_queue', JSON.stringify(evt));
    await redis.quit();

    return res.status(202).json({ ok: true, queued: evt });
}

export default actionTriggering;
