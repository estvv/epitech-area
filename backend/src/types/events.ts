export type ActionPayload<T = any> = {
    area_id: number;
    action_code: string;
    user_id: number;
    payload: T;
};

export type ActionResult<T = any> = {
    area_id: number;
    action_code: string;
    user_id: number;
    result: T;
};

export type ReactionPayload<T = any> = {
    area_id: number;
    reaction_code: string;
    user_id: number;
    payload: T;
};

export type ReactionResult<T = any> = {
    area_id: number;
    reaction_code: string;
    user_id: number;
    result: T;
};

export function isReactionEvent(x: any): x is ReactionPayload {
    return x && typeof x.reactionCode === 'string' && typeof x.reactionId === 'number';
}
