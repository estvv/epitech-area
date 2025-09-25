import { GmailSendMail } from './gmail.sendMail.js';

type ReactionHandler = (payload: any) => Promise<void>;

export const reactionsRegistry: Record<string, ReactionHandler> = {
    'gmail.sendMail': GmailSendMail
};
