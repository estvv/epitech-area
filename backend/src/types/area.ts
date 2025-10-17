import { Request } from 'express';

export interface AreaRequest extends Request {
    user?: {
        user_id?: number;
        email?: string;
    };
};

export interface AreaParams {
    id: number;
};

export interface CreateAreaBody {
    name: string;
    description: string;
    is_enabled: boolean;
};

export interface UpdateAreaBody {
    name?: string;
    description?: string;
    is_enabled?: boolean;
};

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type GetAreasRequest = AreaRequest & Request;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type GetAreaRequest = AreaRequest & Request<AreaParams>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type CreateAreaRequest = AreaRequest & Request<{}, {}, CreateAreaBody>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type UpdateAreaRequest = AreaRequest & Request<AreaParams, {}, UpdateAreaBody>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type DeleteAreaRequest = AreaRequest & Request<AreaParams>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type EnableDisableAreaRequest = AreaRequest & Request<AreaParams>;
