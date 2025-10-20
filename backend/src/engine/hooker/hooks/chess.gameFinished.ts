// Types
import { ActionPayload } from '@/types/action/action.js';
import { ChessPayload, ChessObject } from '@/types/services/chess.js';

export function chessGameFinishedHook(
    payload: ActionPayload<ChessPayload>,
    cache: Map<number, number>,
    everyGames: Array<string>,
    games: Array<ChessObject>
): boolean {
    if (everyGames.length === 0) {
        console.error('No game found for Chess.com user:', payload.payload.username);
        return false;
    }

    if (!cache.get(payload.area_id)) {
        cache.set(payload.area_id, games.length);
        return false;
    }

    if (games.length === cache.get(payload.area_id)) {
        return false;
    }

    return true;
}

export default chessGameFinishedHook;
