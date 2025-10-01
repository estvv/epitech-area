import checkGmailNewMail from './gmail.newMail.js';

type CheckCtx = {
    areaId: number;
    actionId: number;
    user_id: number;
    actionCode: string;
    actionPayload: any;
};

export const actionHandlers: Record<string, (ctx: CheckCtx) => Promise<any>> = {
    'gmail.newMail': checkGmailNewMail
};

export default actionHandlers;
