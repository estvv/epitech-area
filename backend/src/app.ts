import dotenv from 'dotenv';
import express from 'express';
import systemRoutes from './routes/systemRoutes'
import authRoutes from './routes/authRoutes'
import userRoutes from './routes/userRoutes'
import serviceRoutes from './routes/serviceRoutes'

dotenv.config();

const app = express();

// Middlewares
app.use(express.json());

// Test route
app.get('/', (req, res) => {
    res.json({ message: 'Api is up.' });
});

// All routes
app.use('/api/', systemRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/services', serviceRoutes);

export default app;
