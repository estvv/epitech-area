import type { ReactionPayload, ReactionResult } from '../types/reactions.js';
import { discordSendMessage } from './reactions/discord.sendMessage.js';
import { gmailSendMail } from './reactions/gmail.sendMail.js';
import { googleCalendarAddEvent } from './reactions/google.calendar.createEvent.js';
import { googleCalendarChangePermissions } from './reactions/google.calendar.changePermissions.js';

export type ReactionFunc<P = any, O = any> = (payload: ReactionPayload<P>) => Promise<ReactionResult<O> | null>;

export function createReactionHandler<P, O>(fn: (payload: ReactionPayload<P>) => Promise<O | null>): ReactionFunc<P, O> {
    return async (payload: ReactionPayload<P>) => {
        const result = await fn(payload);

        if (!result) {
            return null;
        }

        console.log('Complete handler payload:', payload);
        console.log('Handler result:', result);

        return { ...payload, result };
    };
}

export const reactionHandlers: Record<string, ReactionFunc<any, any>> = {
    'gmail.sendMail': createReactionHandler(gmailSendMail),
    'google.calendar.addEvent': createReactionHandler(googleCalendarAddEvent),
    'google.calendar.changePermissions': createReactionHandler(googleCalendarChangePermissions),
    'discord.sendMessage': createReactionHandler(discordSendMessage)
};

export default reactionHandlers;
