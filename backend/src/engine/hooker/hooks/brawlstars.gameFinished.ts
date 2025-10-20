// Services
import { ActionPayload } from '@/types/action/action.js';
import { BrawlStarsPayload, BrawlStarsObject } from '@/types/services/supercell/brawlstars.js';

export function brawlstarsGameFinishedHook(
    payload: ActionPayload<BrawlStarsPayload>,
    cache: Map<number, string>,
    battles: Array<BrawlStarsObject>
): boolean {
    if (battles.length === 0) {
        return false;
    }

    const latestBattle: BrawlStarsObject = battles[0];

    if (!cache.get(payload.area_id)) {
        cache.set(payload.area_id, latestBattle.battleTime);
        return false;
    }

    if (cache.get(payload.area_id) === latestBattle.battleTime) {
        return false;
    }
    return true;
}

export default brawlstarsGameFinishedHook;
