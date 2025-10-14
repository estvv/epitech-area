import axios from 'axios';
import type { ActionPayload } from '@/types/actions.js';
import { ChessPayload, ChessResult } from '@/types/services/chess.js';

const seenCache = new Map<number, number>();

export async function chesscomGameFinished(payload: ActionPayload<ChessPayload>): Promise<ChessResult | null> {
    const { username, filter } = payload.payload;

    if (!username) {
        console.error('Missing username in payload');
        return null;
    }

    const lastState = seenCache.get(payload.area_id) || null;

    try {
        const archivesRes = await axios.get(`https://api.chess.com/pub/player/${username}/games/archives`);
        const archives = archivesRes.data.archives ?? [];

        if (archives.length === 0) {
            console.error('No archives found for Chess.com user:', username);
            return null;
        }

        const latestArchiveUrl = archives[archives.length - 1];
        const gamesRes = await axios.get(latestArchiveUrl);
        const games: Array<any> = gamesRes.data.games ?? [];

        if (!lastState) {
            seenCache.set(payload.area_id, games.length);
            return null;
        }

        if (games.length === lastState) {
            return null;
        }

        const latestGame = games[games.length - 1];
        console.log('Latest game: ', latestGame);
        const white = latestGame.white.username.toLowerCase();
        const black = latestGame.black.username.toLowerCase();
        const userColor = username.toLowerCase() === white ? 'white' : 'black';
        const resultRaw = latestGame[userColor].result;

        let outcome: 'win' | 'loss' | 'draw' = 'draw';
        if (resultRaw === 'win') {
            outcome = 'win';
        } else if (['checkmated', 'resigned', 'timeout', 'lose'].includes(resultRaw)) {
            outcome = 'loss';
        } else if (['agreed', 'stalemate', 'repetition', 'timevsinsufficient'].includes(resultRaw)) {
            outcome = 'draw';
        }

        seenCache.set(payload.area_id, games.length);

        if (filter !== 'any' && filter !== outcome) {
            return null;
        }

        const resultObj: ChessResult = {
            username,
            rating: latestGame[userColor].rating,
            opponent: userColor === 'white' ? black : white,
            opponent_rating: latestGame[userColor === 'white' ? 'black' : 'white'].rating,
            result: outcome
        };

        console.log(`New Chess.com game detected for ${username}:`, resultObj);
        return resultObj;
    } catch (err) {
        console.error('Failed to fetch Chess.com data:', err);
        return null;
    }
}

export default chesscomGameFinished;
