import dotenv from 'dotenv';
import express from 'express';
import spotifyRoutes from './routes/spotify/spotifyRoutes.js';
import systemRoutes from './routes/systemRoutes.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import actionRoutes from './routes/actionRoutes.js';
import reactionRoutes from './routes/reactionRoutes.js';
import areaRoutes from './routes/areaRoutes.js';
import { connectRedis } from './client.js';
import cors from 'cors';
import cookieParser from 'cookie-parser';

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

// Test route

// Protects all routes below this line
// app.use(authenticateToken);

// Protected route
app.use('/api/auth/oauth2/spotify', spotifyRoutes);

await connectRedis();

// All routes
app.get('/', (req, res) => {
    res.json({ message: 'Api is up.' });
});
app.use('/api', systemRoutes);

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/areas', areaRoutes);
app.use('/api/services', serviceRoutes);

if (process.env.ENABLE_UNIT_TESTS === 'true') {
    app.use('/trigger/action', actionRoutes);
    app.use('/trigger/reaction', reactionRoutes);
}

export default app;
