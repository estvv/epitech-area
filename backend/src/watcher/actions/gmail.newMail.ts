import type { ActionEvent } from "../../types/events.js";

type CheckCtx = {
    areaId: number;
    actionId: number;
    userId: number;
    actionCode: string;
    actionPayload: any;
};

export async function checkGmailNewMail(ctx: CheckCtx): Promise<ActionEvent | null> {

    return null;

    const filterFrom = ctx.actionPayload?.from as string | undefined;

    const newMessage = { messageId: "demo-1", from: filterFrom ?? "noreply@example.com", subject: "Hello" };

    if (filterFrom && newMessage.from !== filterFrom)
        return null;

    return {
        actionCode: ctx.actionCode,
        areaId: ctx.areaId,
        actionId: ctx.actionId,
        payload: { id: newMessage.messageId, from: newMessage.from, subject: newMessage.subject },
    };
}
