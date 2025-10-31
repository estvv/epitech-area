import bcrypt from 'bcrypt';
import { Response } from 'express';

// Models
import User from '@/models/user.js';
import Service from '@/models/service.js';
import Key from '@/models/key.js';

// Types
import {
    GetUserProfileRequest,
    UpdateUserProfileRequest,
    GetUserByIdAsAdminRequest,
    UpdateUserByIdAsAdminRequest,
    DeleteUserByIdAsAdminRequest,
    GetUsersAsAdminRequest,
    CreateUserAsAdminRequest
} from '@/types/user.js';

// Utils
import handlingError from '@/utils/handlingErrors.js';

export const getUserProfile = async (req: GetUserProfileRequest, res: Response) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await User.findOne({
            where: { id: user_id }
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        return res.status(200).json(user);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to fetch user');
    }
};

export const updateUserProfile = async (req: UpdateUserProfileRequest, res: Response) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { name, email, password } = req.body;

        const user = await User.findOne({
            where: { id: user_id }
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (password) {
            const hashedPassword = await bcrypt.hash(password, 10);

            await user.update({ name, email, password: hashedPassword });
        } else {
            await user.update({ name, email });
        }

        return res.status(200).json(user);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to update user');
    }
};

export const getUserServices = async (req: GetUserProfileRequest, res: Response) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await User.findByPk(user_id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const services = await Service.findAll();
        const keys = await Key.findAll({ where: { user_id } });

        const response = services.map(service => {
            const connected = keys.some(k => k.service_code === service.code || k.service_code === service.global_service_code);
            return {
                global_service_code: service.global_service_code,
                code: service.code,
                name: service.name,
                auth: service.auth,
                connected: connected || service.auth === 'none'
            };
        });

        return res.status(200).json(response);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to fetch user services');
    }
};

export const getUsersAsAdmin = async (_: GetUsersAsAdminRequest, res: Response) => {
    try {
        const users = await User.findAll();

        return res.status(200).json(users);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to fetch users');
    }
};

export const getUserByIdAsAdmin = async (req: GetUserByIdAsAdminRequest, res: Response) => {
    try {
        const { id } = req.params;
        const user = await User.findByPk(id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        return res.status(200).json(user);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to fetch user by ID');
    }
};

export const createUserAsAdmin = async (req: CreateUserAsAdminRequest, res: Response) => {
    try {
        const { name, email, role, password } = req.body;

        if (!email || !name) {
            return res.status(400).json({ error: 'Name and email are required.' });
        }

        const existing = await User.findOne({ where: { email } });
        if (existing) {
            return res.status(400).json({ error: 'Email already in use.' });
        }

        const hashedPassword = password ? await bcrypt.hash(password, 10) : null;

        const user = await User.create({
            name,
            email,
            role,
            password: hashedPassword
        });

        return res.status(201).json(user);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to create user');
    }
};

export const updateUserByIdAsAdmin = async (req: UpdateUserByIdAsAdminRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { name, email, role, password } = req.body;
        const user = await User.findByPk(id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const updates = { name, email, role, password };

        if (password) {
            updates.password = await bcrypt.hash(password, 10);
        }

        await user.update(updates);
        return res.status(200).json(user);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to update user by ID');
    }
};

export const deleteUserAsAdmin = async (req: DeleteUserByIdAsAdminRequest, res: Response) => {
    try {
        const { id } = req.params;
        const user = await User.findByPk(id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        await user.destroy();
        return res.status(200).json({ message: 'User deleted successfully.' });
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to delete user');
    }
};

export const patchUserProfile = async (req: GetUserProfileRequest, res: Response) => {
    try {
        const user_id = req.user?.user_id;
        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await User.findByPk(user_id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const updates: Record<string, string> = {};
        const allowedFields = ['name', 'email', 'password'];

        // eslint-disable-next-line
        for (const [key, value] of Object.entries(req.query)) {
            if (allowedFields.includes(key)) {
                updates[key] = String(value);
            }
        }

        if (updates.password) {
            updates.password = await bcrypt.hash(updates.password, 10);
        }

        await user.update(updates);

        return res.status(200).json({ message: 'Profile updated successfully.', user });
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to update user profile');
    }
};
