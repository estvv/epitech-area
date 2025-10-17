import { Request } from 'express';
import { AreaRequest, AreaParams } from './area.js';

export type ReactionPayload<T> = {
    area_id: number;
    reaction_code: string;
    user_id: number;
    payload: T;
};

export type ReactionResult<T> = {
    area_id: number;
    reaction_code: string;
    user_id: number;
    result: T;
};

// Requests / Responses
export interface CreateReactionBody {
    reaction_type: string;
    config: object;
};

export interface UpdateReactionBody {
    reaction_type?: string;
    config?: object;
};

export interface ReactionParams extends AreaParams {
    reaction_id: string;
};

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type GetReactionsRequest = AreaRequest & Request<AreaParams>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type GetReactionRequest = AreaRequest & Request<ReactionParams>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type CreateReactionRequest = AreaRequest & Request<AreaParams, {}, CreateReactionBody>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type UpdateReactionRequest = AreaRequest & Request<ReactionParams, {}, UpdateReactionBody>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type DeleteReactionRequest = AreaRequest & Request<ReactionParams>;
