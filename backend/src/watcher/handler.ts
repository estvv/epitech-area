import { gmailNewMail } from './actions/gmail.newMail.js';
import { ActionPayload, ActionResult } from '../types/actions.js';

export type ActionFunc<P = any, O = any> = (payload: ActionPayload<P>) => Promise<ActionResult<O> | null>;

export function createHandler<P, O>(fn: (payload: ActionPayload<P>) => Promise<O | null>): ActionFunc<P, O> {
    return async (payload: ActionPayload<P>) => {
        console.log(payload);

        const result = await fn(payload);

        if (!result) {
            return null;
        }

        console.log('Complete handler payload:', payload);
        console.log('Handler result:', result);

        return { ...payload, result };
    };
};

export const actionHandlers: Record<string, ActionFunc<any, any>> = {
    'gmail.newMail': createHandler(gmailNewMail)
};

export default actionHandlers;
