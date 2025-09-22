import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import User from '../models/user.js';

const router = Router();

router.post('/register', async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Name, email and password are required.' });
        }

        const userExists = await User.findOne({ where: { email } });
        if (userExists) {
            return res.status(409).json({ error: 'User already exists.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword
        });

        res.status(201).json({ message: 'User registered successfully.', userId: newUser.id });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error.' });
    }
});

export default router;
