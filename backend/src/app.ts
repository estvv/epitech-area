import express from 'express';
import session from "express-session";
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
import areaRoutes from '@/routes/areaRoutes.js';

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

if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET environment variable missing.');
}

app.use(
    session({
        secret: process.env.SESSION_SECRET!,
        resave: false,
        saveUninitialized: false,
        cookie: {
            sameSite: 'none',
            secure: process.env.NODE_ENV === "production",
        },
    })
);

// Middlewares
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());
app.use(passport.session());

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

export default app;
