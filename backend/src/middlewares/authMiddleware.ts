import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Types
import { AuthRequest } from '@/types/authentification.js';

// Models
import User from '@/models/user.js';

// Utils
import handlingError from '@/utils/handlingErrors.js';

export function getUserIdFromExpiredToken(req: Request): number | undefined {
    const { authcookie } = req.cookies;

    if (!authcookie) {
        return undefined;
    }

    try {
        const decoded = jwt.verify(authcookie, process.env.JWT_SECRET!, {
            ignoreExpiration: true
        }) as { user_id?: number };

        return decoded.user_id;
    } catch (err) {
        console.log('Error decoding token:', err);
        return undefined;
    }
}

export async function authenticateToken(req: AuthRequest, res: Response, next: NextFunction) {
    const { authcookie } = req.cookies;

    if (!authcookie) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    const JWT_SECRET = process.env.JWT_SECRET!;

    if (!JWT_SECRET) {
        console.error('JWT_SECRET is not defined in environment variables');
        return res.status(500).json({ message: 'Server configuration error.' });
    }

    try {
        const decoded = jwt.verify(authcookie, JWT_SECRET) as jwt.JwtPayload & { user_id?: number; email?: string; role?: string };

        req.user = decoded;

        return next();
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Invalid token');
    }
}

// Middleware admin
export async function authenticateAdminToken(req: AuthRequest, res: Response, next: NextFunction) {
    const { authcookie } = req.cookies;

    if (!authcookie) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    const JWT_SECRET = process.env.JWT_SECRET!;

    if (!JWT_SECRET) {
        console.error('JWT_SECRET is not defined in environment variables');
        return res.status(500).json({ message: 'Server configuration error.' });
    }

    try {
        const decoded = jwt.verify(authcookie, JWT_SECRET) as jwt.JwtPayload & { user_id?: number; role?: string };

        req.user = decoded;

        if (!decoded.user_id) {
            return res.status(401).json({ message: 'Invalid token payload.' });
        }

        const user = await User.findOne({ where: { id: decoded.user_id } });

        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        if (user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied.' });
        }

        return next();
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Invalid Admin token');
    }
}
