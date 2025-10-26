import { Request } from 'express';

// Types
import { AreaParams } from '@/types/area.js';
import { AuthRequest } from '@/types/authentification.js';

// Attributes
export interface ActionAttributes {
    id: number;
    webhook_id?: number;
    area_id: number;
    action_code: string;
    payload: object;
}

// Watcher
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

// Requests / Responses
export interface ActionParams extends AreaParams {
    action_id: string;
}

export interface CreateActionBody {
    action_type: string;
    config: object;
}

export interface UpdateActionBody {
    action_type?: string;
    config?: object;
}

export type GetActionsRequest = AuthRequest & Request<AreaParams>;

export type GetActionRequest = AuthRequest & Request<ActionParams>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type CreateActionRequest = AuthRequest & Request<AreaParams, {}, CreateActionBody>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type UpdateActionRequest = AuthRequest & Request<ActionParams, {}, UpdateActionBody>;

export type DeleteActionRequest = AuthRequest & Request<ActionParams>;
