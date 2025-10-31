import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import crypto from 'crypto';
import User from '@/models/user.js';

const tokenExpiryHours = 8;

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.AREA_EMAIL,
        pass: process.env.AREA_EMAIL_PASSWORD
    }
});

export const userRegister = async (req: Request, res: Response) => {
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
        const email_confirmation_token = crypto.randomBytes(32).toString('hex');
        const email_confirmation_token_expiry = new Date(Date.now() + tokenExpiryHours * 60 * 60 * 1000);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'user',
            is_email_confirmed: false,
            email_confirmation_token,
            email_confirmation_token_expiry
        });

        // Try to send email
        try {
            const confirmUrl = `${process.env.SECURE_BACKEND_URL}/api/auth/confirm-email?token=${email_confirmation_token}`;
            const mailOptions = {
                from: process.env.AREA_EMAIL,
                to: newUser.email,
                subject: 'Please confirm your email address',
                html: `<p>Hello ${newUser.name},</p>
                       <p>Thank you for registering. Please click the link below to confirm your email address:</p>
                       <a href="${confirmUrl}">${confirmUrl}</a>
                       <p>This link will expire in ${tokenExpiryHours} hours.</p>`
            };

            await transporter.sendMail(mailOptions);

            res.status(201).json({
                message: 'User registered successfully, click the link sent to your email to confirm your account.',
                user_id: newUser.id
            });
        } catch (emailError) {
            console.error('Email sending failed: ', emailError);
            console.error('Email configuration - AREA_EMAIL:', process.env.AREA_EMAIL ? 'set' : 'NOT SET');
            console.error('Email configuration - AREA_EMAIL_PASSWORD:', process.env.AREA_EMAIL_PASSWORD ? 'set' : 'NOT SET');

            // User was created but email failed - inform the user
            res.status(201).json({
                message: 'User registered successfully but confirmation email could not be sent. Please contact support.',
                user_id: newUser.id,
                warning: 'Email service is currently unavailable. Your account has been created but you may need to resend the confirmation email.'
            });
        }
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

        if (!user.is_email_confirmed) {
            return res.status(403).json({ error: 'Please confirm your email before logging in.' });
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

export const confirmEmail = async (req: Request, res: Response) => {
    try {
        const { token } = req.query;
        if (typeof token !== 'string') {
            return res.status(400).json({ error: 'Invalid or missing token.' });
        }

        const user = await User.findOne({ where: { email_confirmation_token: token } });
        if (!user) {
            return res.status(400).json({ error: 'Invalid token.' });
        }

        if (user.email_confirmation_token_expiry && user.email_confirmation_token_expiry < new Date()) {
            return res.status(400).json({ error: 'Token has expired. Please request a new confirmation email.' });
        }

        user.is_email_confirmed = true;
        user.email_confirmation_token = null;
        user.email_confirmation_token_expiry = null;

        await user.save();

        const jwtToken = jwt.sign({ user_id: user.id, email: user.email }, process.env.JWT_SECRET as string, { expiresIn: '1h' });

        res.cookie('authcookie', jwtToken, {
            maxAge: 4 * 60 * 60 * 1000, // 4 heures
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production'
        });

        const acceptsJson = req.headers.accept?.includes('application/json');

        if (acceptsJson) {
            res.status(200).json({
                message: 'Email confirmed successfully.',
                user_id: user.id,
                email: user.email,
                token: jwtToken
            });
        } else {
            res.redirect(`${process.env.SECURE_FRONTEND_URL}/?email_confirmed=true`);
        }
    } catch (error) {
        console.error('Internal server error: ', error);
        res.status(500).json({ error: 'Internal server error.' });
    }
};

export const resendConfirmationEmail = async (req: Request, res: Response) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ error: 'Email is required.' });
        }

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }

        if (user.is_email_confirmed) {
            return res.status(400).json({ error: 'Email is already confirmed.' });
        }

        const email_confirmation_token = crypto.randomBytes(32).toString('hex');
        const email_confirmation_token_expiry = new Date(Date.now() + tokenExpiryHours * 60 * 60 * 1000);

        user.email_confirmation_token = email_confirmation_token;
        user.email_confirmation_token_expiry = email_confirmation_token_expiry;

        await user.save();

        try {
            const confirmUrl = `${process.env.SECURE_BACKEND_URL}/api/auth/confirm-email?token=${email_confirmation_token}`;
            const mailOptions = {
                from: process.env.AREA_EMAIL,
                to: user.email,
                subject: 'Resend: Please confirm your email address',
                html: `<p>Hello ${user.name},</p>
                <p>Please click the link below to confirm your email address:</p>
                <a href="${confirmUrl}">${confirmUrl}</a>
                <p>This link will expire in ${tokenExpiryHours} hours.</p>`
            };

            await transporter.sendMail(mailOptions);

            res.status(200).json({ message: 'Confirmation email resent. Please check your inbox.' });
        } catch (emailError) {
            console.error('Email sending failed: ', emailError);
            res.status(500).json({
                error: 'Failed to send confirmation email. Email service may be unavailable.',
                details: 'Please try again later or contact support.'
            });
        }
    } catch (error) {
        console.error('Internal server error: ', error);
        res.status(500).json({ error: 'Internal server error.' });
    }
};

export const forgotPassword = async (req: Request, res: Response) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ error: 'Email is required.' });
        }

        const user = await User.findOne({ where: { email } });
        if (!user) {
            // For security reasons, we return success even if user doesn't exist
            return res.status(200).json({ message: 'If the email exists, a password reset link has been sent.' });
        }

        const resetPasswordToken = crypto.randomBytes(32).toString('hex');
        const resetPasswordTokenExpiry = new Date(Date.now() + tokenExpiryHours * 60 * 60 * 1000);

        user.resetPasswordToken = resetPasswordToken;
        user.resetPasswordTokenExpiry = resetPasswordTokenExpiry;

        await user.save();

        try {
            const resetUrl = `${process.env.SECURE_FRONTEND_URL}/auth/reset-password?token=${resetPasswordToken}`;
            const mailOptions = {
                from: process.env.AREA_EMAIL,
                to: user.email,
                subject: 'Password Reset Request',
                html: `<p>Hello ${user.name},</p>
                       <p>You requested a password reset. Please click the link below to reset your password:</p>
                       <a href="${resetUrl}">${resetUrl}</a>
                       <p>This link will expire in ${tokenExpiryHours} hours.</p>
                       <p>If you did not request this, please ignore this email and your password will remain unchanged.</p>`
            };

            await transporter.sendMail(mailOptions);

            res.status(200).json({ message: 'If the email exists, a password reset link has been sent.' });
        } catch (emailError) {
            console.error('Email sending failed: ', emailError);
            // For security, still return generic message
            res.status(200).json({ message: 'If the email exists, a password reset link has been sent.' });
        }
    } catch (error) {
        console.error('Internal server error: ', error);
        res.status(500).json({ error: 'Internal server error.' });
    }
};

export const resetPassword = async (req: Request, res: Response) => {
    try {
        const { token, password } = req.body;
        if (!token || !password) {
            return res.status(400).json({ error: 'Token and password are required.' });
        }

        const user = await User.findOne({ where: { resetPasswordToken: token } });
        if (!user) {
            return res.status(400).json({ error: 'Invalid or expired reset token.' });
        }

        if (user.resetPasswordTokenExpiry && user.resetPasswordTokenExpiry < new Date()) {
            return res.status(400).json({ error: 'Reset token has expired. Please request a new password reset.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        user.password = hashedPassword;
        user.resetPasswordToken = null;
        user.resetPasswordTokenExpiry = null;

        await user.save();

        res.status(200).json({ message: 'Password has been reset successfully.' });
    } catch (error) {
        console.error('Internal server error: ', error);
        res.status(500).json({ error: 'Internal server error.' });
    }
};
