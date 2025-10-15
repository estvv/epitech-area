import { NextFunction, Request, Response } from 'express';

export interface IService {
    login(req: Request, res: Response, next?: NextFunction): Promise<void>;
    logout(req: Request, res: Response): Promise<void>;
    callback(req: Request, res: Response): Promise<void>;
    refreshToken(req: Request, res: Response): Promise<void>;
    webhookReceive?(req: Request, res: Response): Promise<void>;
}
