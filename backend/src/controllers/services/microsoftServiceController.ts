import passport from 'passport';
import axios from 'axios';
import { NextFunction, Request, Response } from 'express';
import querystring from 'querystring';
import jwt from 'jsonwebtoken';
import { IService } from '../../types/services.js';
import User from '../../models/user.js';
import { getUserIdFromExpiredToken } from '../../middlewares/authMiddleware.js';

const CLIENT_ID = process.env.MICROSOFT_CLIENT_ID!;
const CLIENT_SECRET = process.env.MICROSOFT_CLIENT_SECRET!;
const REDIRECT_URI = process.env.MICROSOFT_CALLBACK_URL!;
const TOKEN_URL = 'https://login.microsoftonline.com/common/oauth2/v2.0/token';

export default class MicrosoftService implements IService {
    // eslint-disable-next-line class-methods-use-this
    async login(req: Request, res: Response, next: NextFunction): Promise<void> {
        passport.authenticate('microsoft', {
            scope: ['openid', 'profile', 'email', 'offline_access', 'User.Read', 'Mail.ReadWrite', 'Mail.Send', 'Calendars.ReadWrite'],
            prompt: 'consent',
            session: false
        })(req, res, next);
        console.log('Microsoft Login initiated');
    }

    // eslint-disable-next-line class-methods-use-this
    async callback(req: Request, res: Response): Promise<void> {
        passport.authenticate('microsoft', { session: false, failureRedirect: REDIRECT_URI }, (err, user) => {
            if (err || !user) {
                res.status(401).json({ error: 'Authentication failed.' });
                return;
            }

            const token = jwt.sign({ userId: (user as User).id, email: (user as User).email }, process.env.JWT_SECRET!, { expiresIn: '1h' });

            res.cookie('authcookie', token, {
                maxAge: 4 * 60 * 60 * 1000,
                httpOnly: true,
                sameSite: 'lax',
                secure: process.env.NODE_ENV === 'production'
            });

            res.json({ message: 'Microsoft login successful', userId: (user as User).id });
        })(req, res);
    }

    // eslint-disable-next-line class-methods-use-this
    async refreshToken(req: Request, res: Response): Promise<void> {
        const userId = getUserIdFromExpiredToken(req);

        if (!userId) {
            res.status(401).json({ error: 'Unauthorized: user not logged in.' });
            return;
        }

        try {
            const user = await User.findByPk(userId);
            const userKey = await user?.getKey('microsoft');
            const refreshToken = userKey?.refresh_key;

            if (!refreshToken) {
                res.status(400).json({ error: 'No refresh token found for Microsoft service.' });
                return;
            }

            const response = await axios.post(
                TOKEN_URL,
                querystring.stringify({
                    client_id: CLIENT_ID,
                    client_secret: CLIENT_SECRET,
                    grant_type: 'refresh_token',
                    refresh_token: refreshToken,
                    redirect_uri: REDIRECT_URI
                }),
                { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
            );

            const { access_token, expires_in, refresh_token: newRefresh } = response.data;

            await user?.updateKeys('microsoft', {
                api_key: access_token,
                refresh_key: newRefresh ?? refreshToken,
                expires_in
            });

            res.json({ access_token, expires_in });
        } catch (err) {
            res.status(500).json({ error: String(err) });
        }
    }

    // eslint-disable-next-line class-methods-use-this
    async logout(req: Request, res: Response): Promise<void> {
        const userType = req.user as { userId: number; email: string } | undefined;
        const userId = userType?.userId;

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

            await user.updateKeys('microsoft', {
                api_key: '',
                refresh_key: '',
                expires_in: 0
            });

            res.clearCookie('authcookie', {
                httpOnly: true,
                sameSite: 'lax',
                secure: process.env.NODE_ENV === 'production'
            });

            res.json({ message: 'Microsoft tokens removed. User logged out of Microsoft.' });
        } catch (err) {
            res.status(500).json({ error: String(err) });
        }
    }
}
