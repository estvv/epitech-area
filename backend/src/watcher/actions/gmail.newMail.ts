import type { ActionEvent } from '../../types/events.js';

type CheckCtx = {
    areaId: number;
    actionId: number;
    user_id: number;
    actionCode: string;
    actionPayload: any;
};

export async function checkGmailNewMail(ctx: CheckCtx): Promise<ActionEvent | null> {
    return null;
}
