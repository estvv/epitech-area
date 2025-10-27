import { Request } from 'express';

// Types
import { AuthRequest } from '@/types/authentification.js';

// Attributes
export interface UserAttributes {
    id: number;
    name: string;
    email: string;
    role: string;
    password?: string | null;
    google_id?: string | null;
    github_id?: string | null;
    is_email_confirmed?: boolean;
    email_confirmation_token?: string | null;
    email_confirmation_token_expiry?: Date | null;
    resetPasswordToken?: string | null;
    resetPasswordTokenExpiry?: Date | null;
}

// Requests - Responses
export interface UserParams {
    id: string;
}

export interface UpdateUserProfileBody {
    name?: string;
    email?: string;
    password?: string;
}

export interface CreateUserAsAdminBody {
    name: string;
    email: string;
    role?: string;
    password?: string;
}

export interface UpdateUserAsAdminBody {
    name?: string;
    email?: string;
    role?: string;
    password?: string;
}

export type GetUserProfileRequest = AuthRequest;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type UpdateUserProfileRequest = AuthRequest & Request<{}, {}, UpdateUserProfileBody>;

export type GetUserByIdAsAdminRequest = AuthRequest & Request<UserParams>;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type UpdateUserByIdAsAdminRequest = AuthRequest & Request<UserParams, {}, UpdateUserAsAdminBody>;

export type DeleteUserByIdAsAdminRequest = AuthRequest & Request<UserParams>;

export type GetUsersAsAdminRequest = AuthRequest;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type CreateUserAsAdminRequest = AuthRequest & Request<{}, {}, CreateUserAsAdminBody>;
