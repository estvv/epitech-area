import axios from 'axios';

// Types
import { ActionPayload } from '@/types/action/action.js';
import { ChessPayload, ChessResult, ChessObject } from '@/types/services/chess.js';

const seenCache = new Map<number, number>();

export async function chesscomGameFinished(payload: ActionPayload<ChessPayload>): Promise<ChessResult | null> {
    const { username, filter } = payload.payload;

    if (!username) {
        console.error('Missing username in payload');
        return null;
    }

    try {
        const everyGamesRes = await axios.get(`https://api.chess.com/pub/player/${username}/games/archives`);
        const everyGames: Array<string> = everyGamesRes.data.archives ?? [];

        if (everyGames.length === 0) {
            console.error('No game found for Chess.com user:', username);
            return null;
        }

        const latestGames = await axios.get(everyGames[everyGames.length - 1]);
        const games: Array<ChessObject> = latestGames.data.games ?? [];
        const gamesLength = seenCache.get(payload.area_id) || null;

        if (!gamesLength) {
            seenCache.set(payload.area_id, games.length);
            return null;
        }

        if (games.length === gamesLength) {
            return null;
        }

        // Add in cache the match
        seenCache.set(payload.area_id, games.length);

        const latestGame: ChessObject = games[games.length - 1];
        const white = latestGame.white.username.toLowerCase();
        const black = latestGame.black.username.toLowerCase();
        const userColor = username.toLowerCase() === white ? 'white' : 'black';

        let result: 'win' | 'loss' | 'draw' = 'draw';

        if (latestGame[userColor].result === 'win') {
            result = 'win';
        } else if (['checkmated', 'resigned', 'timeout', 'lose'].includes(latestGame[userColor].result)) {
            result = 'loss';
        } else if (['agreed', 'stalemate', 'repetition', 'timevsinsufficient'].includes(latestGame[userColor].result)) {
            result = 'draw';
        }

        if (filter !== 'any' && filter !== result) {
            return null;
        }

        const resultObj: ChessResult = {
            username,
            rating: latestGame[userColor].rating,
            opponent: userColor === 'white' ? black : white,
            opponent_rating: latestGame[userColor === 'white' ? 'black' : 'white'].rating,
            result
        };

        console.log(`New Chess.com game detected for ${username}:`, resultObj);
        return resultObj;
    } catch (err) {
        console.error('Failed to fetch Chess.com data:', err);
        return null;
    }
}

export default chesscomGameFinished;
