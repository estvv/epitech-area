import dotenv from 'dotenv';
import express from 'express';
import systemRoutes from './routes/systemRoutes.js'
import authRoutes from './routes/authRoutes.js'
import userRoutes from './routes/userRoutes.js'
import serviceRoutes from './routes/serviceRoutes.js'
import actionRoutes from './routes/actionRoutes.js'
import reactionRoutes from './routes/reactionRoutes.js'
import { connectRedis } from './client.js'

dotenv.config();

const app = express();

// Middlewares
app.use(express.json());

// Test route
app.get('/', (req, res) => {
    res.json({ message: 'Api is up.' });
});

await connectRedis();

// All routes
app.use('/api/', systemRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/services', serviceRoutes);

if (process.env.ENABLE_UNIT_TESTS === "true") {
    app.use('/trigger/action', actionRoutes);
    app.use('/trigger/reaction', reactionRoutes);
}

export default app;
