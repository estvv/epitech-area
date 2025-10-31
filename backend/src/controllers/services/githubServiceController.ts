import { NextFunction, Request, Response } from 'express';
import passport from 'passport';
import jwt from 'jsonwebtoken';
import { getUserIdFromExpiredToken } from '@/middlewares/authMiddleware.js';
import User from '@/models/user.js';
import Action from '@/models/action.js';
import Area from '@/models/area.js';
import { initRedis } from '@/app/connexion.js';
import parseGitHubWebhook from '@/utils/githubUtils/githubWebhookParser.js';
import { IService } from '@/types/services.js';
import { GithubResult } from '@/types/services/github.js';
import { ActionResult } from '@/types/actions.js';

interface AuthenticatedUser {
    id: string;
    email: string;
}

export default class GithubService implements IService {
    // eslint-disable-next-line class-methods-use-this
    async login(req: Request, res: Response, next: NextFunction): Promise<void> {
        const platform = req.query.platform || 'web';
        passport.authenticate('github', {
            scope: ['user', 'repo'],
            session: false,
            state: JSON.stringify({ platform })
        })(req, res, next);
        console.log('GitHub Login initiated', platform);
    }

    // eslint-disable-next-line class-methods-use-this
    async callback(req: Request, res: Response): Promise<void> {
        passport.authenticate(
            'github',
            { session: false, failureRedirect: `${process.env.SECURE_FRONTEND_URL!}/auth/login` },
            async (err: Error | null, user: AuthenticatedUser | false) => {
                if (err || !user) {
                    res.status(401).json({ error: 'GitHub authentication failed.' });
                    return;
                }
                const token = jwt.sign(
                    { user_id: (user as AuthenticatedUser).id, email: (user as AuthenticatedUser).email },
                    process.env.JWT_SECRET!,
                    { expiresIn: '1year' }
                );
                res.cookie('authcookie', token, {
                    maxAge: 4 * 60 * 60 * 1000,
                    httpOnly: true,
                    sameSite: 'lax',
                    secure: process.env.NODE_ENV === 'production'
                });

                let platform = 'web';
                if (req.query.state) {
                    try {
                        platform = JSON.parse(req.query.state as string).platform || 'web';
                    } catch (error) {
                        console.log('Error parsing state parameter:', error);
                    }
                }
                const redirectUrl =
                    platform === 'web'
                        ? `${process.env.SECURE_FRONTEND_URL}/profile?success=true&service=github`
                        : `com.tek.area://auth/callback?token=${token}`;
                res.redirect(redirectUrl);
            }
        )(req, res);
    }

    // eslint-disable-next-line class-methods-use-this
    async refreshToken(req: Request, res: Response): Promise<void> {
        const user_id = getUserIdFromExpiredToken(req);

        if (!user_id) {
            console.log('user_id not found:', user_id);
            res.status(401).json({ error: 'Unauthorized: user not logged in.' });
            return;
        }

        console.log('User ID for token refresh:', user_id);

        try {
            const user = await User.findByPk(user_id);
            const token = jwt.sign({ user_id: (user as User).id, email: (user as User).email }, process.env.JWT_SECRET!, { expiresIn: '1h' });

            res.cookie('authcookie', token, {
                maxAge: 4 * 60 * 60 * 1000,
                httpOnly: true,
                sameSite: 'lax',
                secure: process.env.NODE_ENV === 'production'
            });

            res.json({ token });
        } catch (err) {
            res.status(500).json({ error: String(err) });
        }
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
        const { body, headers } = req;
        const event = headers['x-github-event'] as string;
        const hookId = headers['x-github-hook-id'] as string;
        const hookIdNumber = parseInt(hookId, 10);
        const action = await Action.findOne({ where: { webhook_id: hookIdNumber } });
        const area = await Area.findOne({ where: { id: action?.area_id } });

        const summary = parseGitHubWebhook(event, body);

        if (!summary) {
            res.status(400).json({ error: `Unhandled GitHub event: ${event}` });
            return;
        }
        const redis = await initRedis();

        const result: ActionResult<GithubResult> = {
            area_id: action?.area_id || 0,
            action_id: action?.id || 0,
            action_code: action?.action_code || '',
            user_id: area?.user_id || 0,
            result: summary as GithubResult
        };

        await redis.lpush('event_queue', JSON.stringify(result));
        res.status(200).json({ payload: result });
    }
}
