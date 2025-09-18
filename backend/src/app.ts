import dotenv from 'dotenv';
import express from 'express';

dotenv.config();

const app = express();

// Middlewares
app.use(express.json());

// Test route
app.get('/', (req, res) => {
    res.json({ message: 'Api is up.' });
});

// All routes
// app.use('/api/example', function);

export default app;
