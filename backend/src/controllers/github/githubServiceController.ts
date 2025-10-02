import { Request, Response } from 'express';
import querystring from 'querystring';
import dotenv from 'dotenv';
import { IService } from '@/types/services.js';

dotenv.config();

const CLIENT_ID = process.env.GITHUB_CLIENT_ID as string;
const CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET as string;
const REDIRECT_URI = process.env.GITHUB_REDIRECT_URI as string;
const STATE: string = "ffrfz42247e6z4e"

export default class GithubService implements IService {
    async login(req: Request, res: Response): Promise<{ message: string }> {
        const params = querystring.stringify({
            client_id: CLIENT_ID,
            redirect_uri: REDIRECT_URI
        });

        res.redirect(`https://github.com/login/oauth/authorize?${params}`);

        console.log('Github Login successful');
        return { message: 'GitHub Login successful' };
    }

    async callback(req: Request, res: Response): Promise<{ message: string }> {
        if (req.params.code) {
            console.log("git code: " + req.params.code);
        }
        return { message: 'GitHub callback' };
    }

    async refreshToken(req: Request, res: Response): Promise<{ message: string }> {
        return { message: 'GitHub refresh' };
    }

    async logout(req: Request, res: Response): Promise<{ message: string }> {
        return { message: 'GitHub logout' };
    }
}
