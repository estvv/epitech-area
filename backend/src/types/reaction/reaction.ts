import { Request } from 'express';

// Types
import { AreaParams } from '@/types/area.js';
import { AuthRequest } from '@/types/authentification.js';

// Attributes
export interface ReactionAttributes {
    id: number;
    area_id: number;
    reaction_code: string;
    payload: object;
}

// Worker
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
export interface ReactionParams extends AreaParams {
    reaction_id: string;
}

export interface CreateReactionBody {
    reaction_type: string;
    config: object;
}

export interface UpdateReactionBody {
    reaction_type?: string;
    config?: object;
}

export type GetReactionsRequest = AuthRequest & Request<AreaParams>;

export type GetReactionRequest = AuthRequest & Request<ReactionParams>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type CreateReactionRequest = AuthRequest & Request<AreaParams, {}, CreateReactionBody>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type UpdateReactionRequest = AuthRequest & Request<ReactionParams, {}, UpdateReactionBody>;

export type DeleteReactionRequest = AuthRequest & Request<ReactionParams>;
