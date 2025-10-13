import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/user.js';

interface AuthRequest extends Request {
    user?: any;
}

export function getUserIdFromExpiredToken(req: Request): number | undefined {
    const { authcookie } = req.cookies;

    if (!authcookie) return undefined;

    const decoded = jwt.decode(authcookie) as { user_id?: number } | null;

    if (!decoded || !decoded.user_id) return undefined;

    return decoded.user_id;
}

export async function authenticateToken(req: AuthRequest, res: Response, next: NextFunction) {
    const { authcookie } = req.cookies;

    if (!authcookie) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    const JWT_SECRET: string | undefined = process.env.JWT_SECRET || undefined;

    if (!JWT_SECRET) {
        console.error('JWT_SECRET is not defined in environment variables');
        return res.status(500).json({ message: 'Server configuration error.' });
    }

    try {
        req.user = jwt.verify(authcookie, JWT_SECRET);
        return next();
    } catch (error) {
        console.error('authenticateToken token verification failed: ', error);
        return res.status(401).json({ message: 'Invalid token.' });
    }
}

export async function authenticateAdminToken(req: AuthRequest, res: Response, next: NextFunction) {
    const { authcookie } = req.cookies;

    if (!authcookie) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    const JWT_SECRET: string | undefined = process.env.JWT_SECRET || undefined;

    if (!JWT_SECRET) {
        console.error('JWT_SECRET is not defined in environment variables');
        return res.status(500).json({ message: 'Server configuration error.' });
    }

    try {
        req.user = jwt.verify(authcookie, JWT_SECRET);

        const userId = (req.user as any).user_id || (req.user as any).id;
        if (!userId) {
            console.error('authenticateAdminToken: Token missing user id');
            return res.status(401).json({ message: 'Invalid token payload.' });
        }

        const user = await User.findOne({ where: { id: userId } });

        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        if (user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied.' });
        }

        return next();
    } catch (error) {
        console.error('authenticateToken token verification failed: ', error);
        return res.status(401).json({ message: 'Invalid token.' });
    }
}
