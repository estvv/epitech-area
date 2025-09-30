import { Request, Response } from 'express';

export interface IService {
    login(req: Request, res: Response): Promise<{ message: string }>;
    logout(req: Request, res: Response): Promise<{ message: string }>;
    callback(req: Request, res: Response): Promise<{ message: string }>;
    refreshToken(req: Request, res: Response): Promise<{ message: string }>;
}
