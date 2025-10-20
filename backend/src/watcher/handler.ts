// Types
import { ActionPayload, ActionResult } from '@/types/action/action.js';

// Actions
import { gmailNewMail } from '@/watcher/actions/gmail.newMail.js';
import { openweatherRainAtLocation } from '@/watcher/actions/openweather.rainAtLocation.js';
import { cronAction } from '@/watcher/actions/cron.js';
import { chesscomGameFinished } from '@/watcher/actions/chess.gameFinished.js';
import { brawlstarsGameFinished } from '@/watcher/actions/brawlstars.gameFinished.js';
import { clashroyaleGameFinished } from '@/watcher/actions/clashroyale.gameFinished.js';
import { googleCalendarUpcomingEvent } from '@/watcher/actions/google.calendar.upcomingEvent.js';
import { googleDriveNewFile } from '@/watcher/actions/google.drive.newFile.js';
import { googleDriveEditFile } from '@/watcher/actions/google.drive.editFile.js';
import { steamGameOnSale } from '@/watcher/actions/steam.gameOnSale.js'

export type ActionFunc<P, O> = (payload: ActionPayload<P>) => Promise<ActionResult<O> | null>;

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

export const actionHandlers = {
    'gmail.newMail': createHandler(gmailNewMail),
    'openweather.rainAtLocation': createHandler(openweatherRainAtLocation),
    'steam.gameOnSale': createHandler(steamGameOnSale),
    'chess.gameFinished': createHandler(chesscomGameFinished),
    'cron': createHandler(cronAction),
    'brawl-stars.gameFinished': createHandler(brawlstarsGameFinished),
    'clash-royale.gameFinished': createHandler(clashroyaleGameFinished),
    'google.calendar.upcomingEvent': createHandler(googleCalendarUpcomingEvent),
    'google.drive.newFile': createHandler(googleDriveNewFile),
    'google.drive.editFile': createHandler(googleDriveEditFile)
};

export type ActionHandlers = typeof actionHandlers;

export type ActionHandlerKey = keyof ActionHandlers;

export const getHandler = <K extends keyof ActionHandlers>(key: K): ActionHandlers[K] | undefined => actionHandlers[key];
