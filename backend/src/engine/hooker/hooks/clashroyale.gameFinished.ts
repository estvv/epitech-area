// Services
import { ActionPayload } from '@/types/action/action.js';
import { ClashRoyalePayload, ClashRoyaleObject } from '@/types/services/supercell/clashroyale.js';

export function clashroyaleGameFinishedHook(
    payload: ActionPayload<ClashRoyalePayload>,
    cache: Map<number, string>,
    battles: Array<ClashRoyaleObject>
): boolean {
    if (battles.length === 0) {
        return false;
    }

    const latestBattle: ClashRoyaleObject = battles[0];

    if (!cache.get(payload.area_id)) {
        cache.set(payload.area_id, latestBattle.battleTime);
        return false;
    }

    if (cache.get(payload.area_id) === latestBattle.battleTime) {
        return false;
    }
    return true;
}

export default clashroyaleGameFinishedHook;
