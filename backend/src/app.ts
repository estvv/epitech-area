import dotenv from 'dotenv';
import express from 'express';
import { authenticateToken } from './middlewares/authMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import spotifyRoutes from './routes/spotify/spotifyRoutes.js';

dotenv.config();

const app = express();

// Middlewares
app.use(express.json());

// Test route
app.get('/', (req, res) => {
    res.json({ message: 'Api is up.' });
});

// Routes
app.use('/api/auth', authRoutes);

// Protects all routes below this line
app.use(authenticateToken);

// Protected route
app.use('/api/auth/oauth2/spotify', spotifyRoutes);

export default app;
