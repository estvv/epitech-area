import type { ReactionPayload, ReactionResult } from '../types/reactions.js';
import { gmailSendMail } from './reactions/gmail.sendMail.js';

export type ReactionFunc<P = any, O = any> = (payload: ReactionPayload<P>) => Promise<ReactionResult<O> | null>;

export function createReactionHandler<P, O>(fn: (payload: ReactionPayload<P>) => Promise<O | null>): ReactionFunc<P, O> {
    return async (payload: ReactionPayload<P>) => {
        const result = await fn(payload);

        if (!result) {
            return null;
        }

        return { ...payload, result };
    };
}

export const reactionHandlers: Record<string, ReactionFunc<any, any>> = {
    'gmail.sendMail': createReactionHandler(gmailSendMail)
};

export default reactionHandlers;
