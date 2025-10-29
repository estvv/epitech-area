export type ActionPayload<T> = {
    action_id: number;
    area_id: number;
    action_code: string;
    user_id: number;
    payload: T;
};

export type ActionResult<T> = {
    action_id: number;
    area_id: number;
    action_code: string;
    user_id: number;
    result: T;
};
