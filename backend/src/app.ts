import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { connectRedis } from '@/client.js';

// Routes
import systemRoutes from '@/routes/systemRoutes.js';
import authRoutes from '@/routes/authRoutes.js';
import userRoutes from '@/routes/userRoutes.js';
import serviceRoutes from '@/routes/serviceRoutes.js';
import actionRoutes from '@/routes/actionRoutes.js';
import reactionRoutes from '@/routes/reactionRoutes.js';
import areaRoutes from '@/routes/areaRoutes.js';
import adminRoutes from '@/routes/adminRoutes.js';

// Config
import passport from '@/config/passport.js';

const filename = fileURLToPath(import.meta.url);
const dir = dirname(filename);

dotenv.config({ path: resolve(dir, '../../.env') });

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
app.use('/api/admin', adminRoutes);

if (process.env.ENABLE_UNIT_TESTS === 'true') {
    app.use('/trigger/action', actionRoutes);
    app.use('/trigger/reaction', reactionRoutes);
}

export default app;
