import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import systemRoutes from './routes/systemRoutes.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import actionRoutes from './routes/actionRoutes.js';
import reactionRoutes from './routes/reactionRoutes.js';
import areaRoutes from './routes/areaRoutes.js';
import { connectRedis } from './client.js';
import passport from './config/passport.js';

const app = express();

// CORS pour accepter plusieurs origines en dév j'vais plusieurs pb y a des trucs qui tournait chez moi
const allowedOrigins = [
    process.env.SECURE_FRONTEND_URL,
    'http://localhost:3000',
    'http://localhost:3001'
].filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin) return callback(null, true);

            if (allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                console.warn(`CORS: Origin ${origin} not allowed`);
                callback(new Error('Not allowed by CORS'));
            }
        },
        credentials: true
    })
);

// Middlewares
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());

await connectRedis();

// Test routes
app.get('/', (req, res) => {
    res.json({ message: 'Api is up.' });
});

// All routes
app.use('/', systemRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/areas', areaRoutes);
app.use('/api/services', serviceRoutes);

if (process.env.ENABLE_UNIT_TESTS === 'true') {
    app.use('/trigger/action', actionRoutes);
    app.use('/trigger/reaction', reactionRoutes);
}

export default app;
