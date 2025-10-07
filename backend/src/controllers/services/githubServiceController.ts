import { Request, Response } from 'express';
import querystring from 'querystring';
import dotenv from 'dotenv';
import { IService } from '@/types/services.js';
import passport from 'passport';

dotenv.config();

const CLIENT_ID = process.env.GITHUB_CLIENT_ID as string;
const CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET as string;
const REDIRECT_URI = process.env.GITHUB_REDIRECT_URI as string;

const ensureAuthenticated = (req: any, res: any, next: any) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Login required" });
};

export default class GithubService implements IService {
    async login(req: Request, res: Response): Promise<void> {
        // ensureAuthenticated
        passport.authenticate("github")

        console.log('Github Login successful');
        res.status(200).json( { message: 'GitHub Login successful' });
    }

    async callback(req: Request, res: Response): Promise<void> {
        passport.authenticate("github", {
            failureRedirect: "/",
            successRedirect: "/",
            session: true,
        })
        res.status(200).json({ message: 'GitHub callback' });
    }

    async refreshToken(req: Request, res: Response): Promise<void> {
        res.status(200).json({ message: 'GitHub refresh' });
    }

    async logout(req: Request, res: Response): Promise<void> {
        res.status(200).json({ message: 'GitHub logout' });
    }
}
