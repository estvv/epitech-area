import passport from 'passport';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { IService } from '@/types/services.js';
import { getUserIdFromExpiredToken } from '../../middlewares/authMiddleware.js';
import User from '../../models/user.js';
import parseGitHubWebhook from '../../middlewares/services_middlewares/githubWebhookParser.js';

interface AuthenticatedUser {
    id: string;
    email: string;
}

export default class GithubService implements IService {
    // eslint-disable-next-line class-methods-use-this
    async login(req: Request, res: Response, next: NextFunction): Promise<void> {
        passport.authenticate('github', {
            scope: ['user', 'repo'],
            session: false
        })(req, res, next);
        console.log('GitHub Login initiated');
    }

    // eslint-disable-next-line class-methods-use-this
    async callback(req: Request, res: Response): Promise<void> {
        passport.authenticate('github', { session: false }, (err: Error | null, user: AuthenticatedUser | false) => {
            if (err) {
                console.error('GitHub OAuth error:', err);
                res.status(401).json({ error: 'GitHub authentication failed.' });
                return;
            }
            if (!user) {
                res.status(401).json({ error: 'GitHub authentication failed: no user returned.' });
                return;
            }

            const token = jwt.sign({ user_id: (user as AuthenticatedUser).id, email: (user as AuthenticatedUser).email }, process.env.JWT_SECRET!, {
                expiresIn: '1year'
            });

            res.cookie('authcookie', token, {
                maxAge: 4 * 60 * 60 * 1000,
                httpOnly: true,
                sameSite: 'lax',
                secure: process.env.NODE_ENV === 'production'
            });

            res.redirect(process.env.SECURE_FRONTEND_URL!);
        })(req, res);
    }

    // eslint-disable-next-line class-methods-use-this
    async refreshToken(req: Request, res: Response): Promise<void> {
        res.status(200).json({ message: "GitHub doesn't support refresh tokens" });
    }

    // eslint-disable-next-line class-methods-use-this
    async logout(req: Request, res: Response): Promise<void> {
        const user_id = getUserIdFromExpiredToken(req);

        if (!user_id) {
            res.status(401).json({ error: 'Unauthorized: user not logged in.' });
            return;
        }

        try {
            const user = await User.findByPk(user_id);
            if (!user) {
                res.status(404).json({ error: 'User not found.' });
                return;
            }

            await user.updateKeys('github', {
                api_key: '',
                refresh_key: '',
                expires_in: 0
            });

            res.clearCookie('authcookie', {
                httpOnly: true,
                sameSite: 'lax',
                secure: process.env.NODE_ENV === 'production'
            });

            res.redirect(`${process.env.SECURE_FRONTEND_URL}/auth/login`);
        } catch (err) {
            res.status(500).json({ error: String(err) });
        }
    }

    // eslint-disable-next-line class-methods-use-this
    async webhookReceive(req: Request, res: Response): Promise<void> {
        const event = req.headers['x-github-event'] as string;
        const { body } = req;

        const summary = parseGitHubWebhook(event, body);

        if (!summary) {
            res.status(400).json({ error: `Unhandled GitHub event: ${event}` });
            return;
        }
        res.status(200).json({ message: 'Parsed github webhook', data: summary });
    }
}
