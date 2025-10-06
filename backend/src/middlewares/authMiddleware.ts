import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET as string;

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

    try {
        req.user = jwt.verify(authcookie, JWT_SECRET);
        return next();
    } catch (error) {
        console.error('authenticateToken token verification failed: ', error);
        return res.status(401).json({ message: 'Invalid token.' });
    }
};

export default authenticateToken;
