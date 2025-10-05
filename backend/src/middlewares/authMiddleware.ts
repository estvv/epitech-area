import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface AuthRequest extends Request {
    user?: any;
}

export function getUserIdFromExpiredToken(req: Request): number | undefined {
    const { authcookie } = req.cookies;

    if (!authcookie) return undefined;

    const decoded = jwt.decode(authcookie) as { userId?: number } | null;

    if (!decoded || !decoded.userId) return undefined;

    return decoded.userId; // userId from payload, regardless of expiry
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
    const { authcookie } = req.cookies;

    if (!authcookie) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    const JWT_SECRET = process.env.JWT_SECRET;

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
};

export default authenticateToken;
