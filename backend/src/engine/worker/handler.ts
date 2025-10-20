// Types
import type { ReactionPayload, ReactionResult } from '@/types/reaction/reaction.js';

// Reactions
import { discordSendMessage } from '@/engine/worker/reactions/discord.sendMessage.js';
import { gmailSendMail } from '@/engine/worker/reactions/gmail.sendMail.js';
import { googleCalendarAddEvent } from '@/engine/worker/reactions/google.calendar.createEvent.js';
import { googleTaskAddTask } from '@/engine/worker/reactions/google.task.createTask.js';
import { spotifyPlaySong } from '@/engine/worker/reactions/spotify.playSong.js';
import { sendNotification } from '@/engine/worker/reactions/notify.sendNotification.js';

export type ReactionFunc<P, O> = (payload: ReactionPayload<P>) => Promise<ReactionResult<O> | null>;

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

export const reactionHandlers = {
    'gmail.sendMail': createReactionHandler(gmailSendMail),
    'google.calendar.addEvent': createReactionHandler(googleCalendarAddEvent),
    'discord.sendMessage': createReactionHandler(discordSendMessage),
    'google.task.addTask': createReactionHandler(googleTaskAddTask),
    'spotify.playSong': createReactionHandler(spotifyPlaySong),
    'notify.sendNotification': createReactionHandler(sendNotification)
};

export type ReactionHandlers = typeof reactionHandlers;

export type ReactionHandlerKey = keyof ReactionHandlers;

export const getHandler = <K extends ReactionHandlerKey>(key: K): ReactionHandlers[K] => reactionHandlers[key];
