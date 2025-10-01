import dotenv from 'dotenv';
import express from 'express';
import { authenticateToken } from './middlewares/authMiddleware.js';
import spotifyRoutes from './routes/spotify/spotifyRoutes.js';
import systemRoutes from './routes/systemRoutes.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import actionRoutes from './routes/actionRoutes.js';
import reactionRoutes from './routes/reactionRoutes.js';
import { connectRedis } from './client.js';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import googleRoutes from './routes/google/googleRoutes.js';
import passport from './config/passport.js';

dotenv.config();

const app = express();

app.use(
    cors({
        origin: process.env.SECURE_FRONTEND_URL,
        credentials: true
    })
);

// Middlewares
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());

// Test route
app.get('/', (req, res) => {
    res.json({ message: 'Api is up.' });
});

// Routes
app.use('/api/', systemRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/auth/oauth2/google', googleRoutes);

// Protects all routes below this line
app.use(authenticateToken);

// Protected route
app.use('/api/auth/oauth2/spotify', spotifyRoutes);
await connectRedis();

// All routes
app.use('/api/users', userRoutes);
app.use('/api/services', serviceRoutes);

if (process.env.ENABLE_UNIT_TESTS === 'true') {
    app.use('/trigger/action', actionRoutes);
    app.use('/trigger/reaction', reactionRoutes);
}

export default app;
