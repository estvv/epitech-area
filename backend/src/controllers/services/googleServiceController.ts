import passport from 'passport';
import axios from 'axios';
import { NextFunction, Request, Response } from 'express';
import querystring from 'querystring';
import jwt from 'jsonwebtoken';
import { IService } from '../../types/services.js';
import User from '../../models/user.js';
import { getUserIdFromExpiredToken } from '../../middlewares/authMiddleware.js';

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID!;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET!;
const REDIRECT_URI = process.env.GOOGLE_CALLBACK_URL!;

export default class GoogleService implements IService {
    // eslint-disable-next-line class-methods-use-this
    async login(req: Request, res: Response, next: NextFunction): Promise<void> {
        passport.authenticate('google', {
            scope: [
                'profile',
                'email',
                'https://www.googleapis.com/auth/calendar',
                'https://www.googleapis.com/auth/gmail.modify',
                'https://www.googleapis.com/auth/gmail.send'
            ],
            accessType: 'offline',
            prompt: 'consent',
            session: false
        })(req, res, next);

        console.log('Google Login initiated');
    }

    // eslint-disable-next-line
    async callback(req: Request, res: Response): Promise<void> {
        passport.authenticate('google', { session: false, failureRedirect: REDIRECT_URI }, async (err, user) => {
            if (err || !user) {
                res.status(401).json({ error: 'Authentication failed.' });
                return;
            }
            const token = jwt.sign({ userId: (user as User).id, email: (user as User).email }, process.env.JWT_SECRET!, { expiresIn: '1h' });
            // const userKey = await (user as User).getKey('google');
            // const refresh_token = userKey?.refresh_key ?? null;
            // const expires_in = 3600;

            res.cookie('authcookie', token, {
                maxAge: 4 * 60 * 60 * 1000,
                httpOnly: true,
                sameSite: 'lax',
                secure: false
            });

            // res.json({
            //     message: 'Google authentication successful',
            //     user_id: (user as User).id,
            //     token,
            //     refresh_token,
            //     expires_in
            // });

            res.redirect(process.env.SECURE_FRONTEND_URL!);
        })(req, res);
    }

    // eslint-disable-next-line
    async refreshToken(req: Request, res: Response): Promise<void> {
        const userId = getUserIdFromExpiredToken(req);

        if (!userId) {
            console.log('userId not found:', userId);
            res.status(401).json({ error: 'Unauthorized: user not logged in.' });
            return;
        }

        console.log('User ID for token refresh:', userId);

        try {
            const user = await User.findByPk(userId);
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

            res.json({ access_token, expires_in });
        } catch (err) {
            res.status(500).json({ error: String(err) });
        }
    }

    // eslint-disable-next-line
    async logout(req: Request, res: Response): Promise<void> {
        const userId = getUserIdFromExpiredToken(req);

        if (!userId) {
            res.status(401).json({ error: 'Unauthorized: user not logged in.' });
            return;
        }

        try {
            const user = await User.findByPk(userId);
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

            res.json({ message: 'Google tokens removed. User logged out of Google.' });
        } catch (err) {
            res.status(500).json({ error: String(err) });
        }
    }
}
