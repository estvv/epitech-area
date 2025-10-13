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
