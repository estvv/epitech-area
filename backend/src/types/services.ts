import { NextFunction, Request, Response } from 'express';

import { AuthRequest } from '@/types/authentification.js';

// Attributes
export interface ServiceAttributes {
    code: string;
    global_service_code: string;
    name: string;
    auth: string;
}

export interface IService {
    login(req: Request, res: Response, next?: NextFunction): Promise<void>;
    logout(req: Request, res: Response): Promise<void>;
    callback(req: Request, res: Response): Promise<void>;
    refreshToken(req: Request, res: Response): Promise<void>;
    webhookReceive?(req: Request, res: Response): Promise<void>;
}

// Requests - Responses
export interface ServiceParams {
    code: string;
}

export type ServiceRequest = AuthRequest & Request<ServiceParams>;
