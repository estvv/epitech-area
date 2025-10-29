import passport from 'passport';
import axios from 'axios';
import { NextFunction, Request, Response } from 'express';
import querystring from 'querystring';
import jwt from 'jsonwebtoken';
import { IService } from '@/types/services.js';
import User from '@/models/user.js';
import { getUserIdFromExpiredToken } from '@/middlewares/authMiddleware.js';

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID!;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET!;
const FRONTEND_WEB_URL = process.env.SECURE_FRONTEND_URL!;

export default class GoogleService implements IService {
    // eslint-disable-next-line class-methods-use-this
    async login(req: Request, res: Response, next: NextFunction): Promise<void> {
        const platform = req.query.platform || 'web';

        passport.authenticate('google', {
            scope: [
                'profile',
                'email',
                'https://www.googleapis.com/auth/calendar',
                'https://www.googleapis.com/auth/gmail.modify',
                'https://www.googleapis.com/auth/gmail.send',
                'https://www.googleapis.com/auth/tasks',
                'https://www.googleapis.com/auth/drive'
            ],
            accessType: 'offline',
            prompt: 'consent',
            session: false,
            state: JSON.stringify({ platform })
        })(req, res, next);

        console.log('Google Login initiated', platform);
    }

    // eslint-disable-next-line class-methods-use-this
    async callback(req: Request, res: Response): Promise<void> {
        passport.authenticate('google', { session: false, failureRedirect: `${FRONTEND_WEB_URL}/auth/login` }, async (err, user) => {
            if (err || !user) {
                res.status(401).json({ error: 'Authentication failed.' });
                return;
            }

            const token = jwt.sign({ user_id: (user as User).id, email: (user as User).email }, process.env.JWT_SECRET!, { expiresIn: '1h' });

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

            const redirectUrl = platform === 'web' ? FRONTEND_WEB_URL : `com.tek.area://auth/callback?token=${token}`;

            res.redirect(redirectUrl);
        })(req, res);
    }

    // eslint-disable-next-line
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
            const userKey = await user?.getKey('google');
            const userRefreshToken = userKey?.refresh_key;

            if (!userRefreshToken) {
                res.status(400).json({ error: 'No refresh token found for user' });
                return;
            }

            const response = await axios.post(
                'https://oauth2.googleapis.com/token',
                querystring.stringify({
                    grant_type: 'refresh_token',
                    refresh_token: userRefreshToken,
                    client_id: CLIENT_ID,
                    client_secret: CLIENT_SECRET
                }),
                { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
            );

            const { access_token, expires_in } = response.data;

            console.log('New Access Token:', access_token);
            console.log('Expires In:', expires_in);

            await user?.updateKeys('google', {
                api_key: access_token,
                refresh_key: userRefreshToken,
                expires_in
            });

            const token = jwt.sign({ user_id: (user as User).id, email: (user as User).email }, process.env.JWT_SECRET!, { expiresIn: '1h' });

            res.cookie('authcookie', token, {
                maxAge: 4 * 60 * 60 * 1000,
                httpOnly: true,
                sameSite: 'lax',
                secure: process.env.NODE_ENV === 'production'
            });

            res.json({ access_token, expires_in, token });
        } catch (err) {
            res.status(500).json({ error: String(err) });
        }
    }

    // eslint-disable-next-line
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

            await user.updateKeys('google', {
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
}
