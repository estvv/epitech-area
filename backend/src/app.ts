import dotenv from 'dotenv';
import express from 'express';
import systemRoutes from './routes/systemRoutes.js'
import authRoutes from './routes/authRoutes.js'
import userRoutes from './routes/userRoutes.js'
import serviceRoutes from './routes/serviceRoutes.js'
import triggersRoutes from './routes/triggersRoutes.js'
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

console.log(process.env.ENABLE_UNIT_TESTS);

if (process.env.ENABLE_UNIT_TESTS === "true") {
    console.log("ENABLED");
    app.use('/triggers', triggersRoutes);
}

export default app;
