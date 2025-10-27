import { gmailNewMail } from '@/engine/watcher/actions/gmail.newMail.js';
import { openweatherRainAtLocation } from '@/engine/watcher/actions/openweather.rainAtLocation.js';
import { cronAction } from '@/engine/watcher/actions/cron.js';
import { chesscomGameFinished } from '@/engine/watcher/actions/chess.gameFinished.js';
import { addGitHubWebhook } from '@/utils/githubUtils/githubWebhookSettup.js';
import { ActionPayload, ActionResult } from '@/types/actions.js';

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
    'chess.gameFinished': createHandler(chesscomGameFinished),
    cron: createHandler(cronAction),
    'github.webhookTriggered': createHandler(addGitHubWebhook)
};

export default actionHandlers;
