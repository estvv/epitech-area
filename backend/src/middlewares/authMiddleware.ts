import jwt from 'jsonwebtoken';

export const authenticate = (req, res, next) => {
    const { authcookie } = req.cookies;

    if (!authcookie) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    try {
        req.user = jwt.verify(authcookie, process.env.JWT_SECRET);
        return next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid token.' });
    }
};

export const adminAuthenticate = (req, res, next) => {
    const { authcookie } = req.cookies;

    if (!authcookie) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    try {
        req.user = jwt.verify(authcookie, process.env.JWT_SECRET);
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied.' });
        }
        return next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid token.' });
    }
};
