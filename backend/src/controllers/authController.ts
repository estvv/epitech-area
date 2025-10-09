import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/user.js';

export const userRegister = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;

        console.log("REGISTER BODY:", req.body);

        if (!name || !email || !password) {
            console.log("wtf");
            return res.status(400).json({ error: 'Name, email and password are required.' });
        }

        const userExists = await User.findOne({ where: { email } });
        if (userExists) {
            console.log("wtf2");
            return res.status(409).json({ error: 'User already exists.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword
        });

        const token = jwt.sign({ user_id: newUser.id, email: newUser.email }, process.env.JWT_SECRET as string, { expiresIn: '1h' });

        res.cookie('authcookie', token, {
            maxAge: 4 * 60 * 60 * 1000,
            httpOnly: true,
            sameSite: 'none',
            secure: process.env.NODE_ENV === 'production'
        });
        res.status(201).json({ message: 'User registered successfully.', user_id: newUser.id, token });
    } catch (error) {
        console.error('Internal server error: ', error);
        res.status(500).json({ error: 'Internal server error.' });
    }
};

export const userLogin = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required.' });
        }

        const user = await User.findOne({ where: { email } });

        if (!user || !user.password) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        const token = jwt.sign({ user_id: user.id, email: user.email }, process.env.JWT_SECRET as string, { expiresIn: '1h' });

        res.cookie('authcookie', token, {
            maxAge: 4 * 60 * 60 * 1000,
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production'
        });
        res.status(200).json({ message: 'Login successful.', user_id: user.id, token });
    } catch (error) {
        console.error('Internal server error: ', error);
        res.status(500).json({ error: 'Internal server error.' });
    }
};

export const userLogout = (req: Request, res: Response) => {
    res.cookie('authcookie', '', {
        maxAge: 0,
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production'
    });
    res.status(200).json({ message: 'Logout successful.' });
};
