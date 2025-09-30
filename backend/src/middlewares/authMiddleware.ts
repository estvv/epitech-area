import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET as string;

interface AuthRequest extends Request {
    user?: any;
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
    const { authcookie } = req.cookies;

    if (!authcookie) {
        return res.status(401).json({ message: 'TEST: Access denied. No token provided.' });
    }

    try {
        req.user = jwt.verify(authcookie, JWT_SECRET);
        return next();
    } catch (error) {
        console.error('Token verification failed: ', error);
        return res.status(401).json({ message: 'Invalid token.' });
    }
};

export default authenticateToken;
