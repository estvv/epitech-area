import GmailSendMail from './gmail.sendMail.js';

type ReactionHandler = (payload: any) => Promise<void>;

// eslint-disable-next-line
export const reactionsRegistry: Record<string, ReactionHandler> = {
    'gmail.sendMail': GmailSendMail
};
