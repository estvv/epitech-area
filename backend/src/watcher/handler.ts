import { gmailNewMail } from './actions/gmail.newMail.js';
import { openweatherRainAtLocation } from './actions/openweather.rainAtLocation.js';
import { ActionPayload, ActionResult } from '../types/actions.js';
import { cronAction } from './actions/cron.js';
import { chesscomGameFinished } from './actions/chess.gameFinished.js';
import { steamGameOnSale } from './actions/steam.gameOnSale.js';
import { brawlstarsGameFinished } from './actions/brawlstars.gameFinished.js';

export type ActionFunc<P = any, O = any> = (payload: ActionPayload<P>) => Promise<ActionResult<O> | null>;

export function createHandler<P, O>(fn: (payload: ActionPayload<P>) => Promise<O | null>): ActionFunc<P, O> {
    return async (payload: ActionPayload<P>) => {
        const result = await fn(payload);

        if (!result) {
            return null;
        }

        console.log('Complete handler payload:', payload);
        console.log('Handler result:', result);

        return { ...payload, result };
    };
}

export const actionHandlers: Record<string, ActionFunc<any, any>> = {
    'gmail.newMail': createHandler(gmailNewMail),
    'openweather.rainAtLocation': createHandler(openweatherRainAtLocation),
    'steam.gameOnSale': createHandler(steamGameOnSale),
    'chess.gameFinished': createHandler(chesscomGameFinished),
    'cron': createHandler(cronAction),
    'brawlstars.gameFinished': createHandler(brawlstarsGameFinished)
};

export default actionHandlers;
