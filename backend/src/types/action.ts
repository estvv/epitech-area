import { Request } from 'express';
import { AreaRequest, AreaParams } from './area.js';

// Watcher
export type ActionPayload<T> = {
    area_id: number;
    action_code: string;
    user_id: number;
    payload: T;
};

export type ActionResult<T> = {
    area_id: number;
    action_code: string;
    user_id: number;
    result: T;
};

// Requests / Responses
export interface CreateActionBody {
    action_type: string;
    config: object;
};

export interface UpdateActionBody {
    action_type?: string;
    config?: object;
};

export interface ActionParams extends AreaParams {
    action_id: string;
};

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type GetActionsRequest = AreaRequest & Request<AreaParams>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type GetActionRequest = AreaRequest & Request<ActionParams>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type CreateActionRequest = AreaRequest & Request<AreaParams, {}, CreateActionBody>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type UpdateActionRequest = AreaRequest & Request<ActionParams, {}, UpdateActionBody>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type DeleteActionRequest = AreaRequest & Request<ActionParams>;
