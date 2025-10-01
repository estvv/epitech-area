import passport from 'passport';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../../models/user.js';

export function GoogleLogin(req: Request, res: Response, next: Function) {
    passport.authenticate('google', {
        scope: [
            'profile',
            'email',
            'https://www.googleapis.com/auth/calendar',
            'https://www.googleapis.com/auth/gmail.readonly',
            'https://www.googleapis.com/auth/gmail.send'
        ],
        accessType: 'offline',
        prompt: 'consent',
        session: false
    })(req, res, next);
}

export function GoogleCallback(req: Request, res: Response) {
    const user = req.user as User | undefined;

    if (!user) {
        return res.status(401).json({ error: 'Authentication failed.' });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, process.env.JWT_SECRET!, { expiresIn: '1h' });

    res.cookie('authcookie', token, {
        maxAge: 4 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production'
    });

    res.json({ message: 'Google login successful', userId: user.id });
}
