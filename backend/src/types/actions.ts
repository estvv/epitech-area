export type ActionPayload<T = any> = {
    action_id: number;
    area_id: number;
    action_code: string;
    user_id: number;
    payload: T;
};

export type ActionResult<T = any> = {
    action_id: number;
    area_id: number;
    action_code: string;
    user_id: number;
    result: T;
};
