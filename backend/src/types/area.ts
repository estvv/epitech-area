import { Request } from 'express';

// Types
import { AuthRequest } from '@/types/authentification.js';

// Attributes
export interface AreaAttributes {
    id: number;
    user_id: number;
    name: string;
    description: string;
    is_enabled: boolean;
    last_executed?: string;
}

// Requests - Responses
export interface AreaParams {
    id: number;
}

export interface CreateAreaBody {
    name: string;
    description: string;
    is_enabled: boolean;
}

export interface UpdateAreaBody {
    name?: string;
    description?: string;
    is_enabled?: boolean;
}

export type GetAreasRequest = AuthRequest & Request;

export type GetAreaRequest = AuthRequest & Request<AreaParams>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type CreateAreaRequest = AuthRequest & Request<{}, {}, CreateAreaBody>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type UpdateAreaRequest = AuthRequest & Request<AreaParams, {}, UpdateAreaBody>;

export type DeleteAreaRequest = AuthRequest & Request<AreaParams>;

export type EnableDisableAreaRequest = AuthRequest & Request<AreaParams>;
