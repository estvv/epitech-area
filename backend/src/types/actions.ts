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
