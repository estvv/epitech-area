import bcrypt from 'bcrypt';
import User from '../models/user.js';
import handlingError from '../utils/handlingErrors.js';

export const getUserProfile = async (req: any, res: any) => {
    try {
        const userId = req.user?.userId;

        console.log(req);
        console.log(req.user);

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await User.findOne({
            where: { id: userId }
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        return res.json(user);
    } catch (err) {
        return handlingError(res, err, 'Failed to fetch users');
    }
};

export const updateUserProfile = async (req: any, res: any) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { name, email, password } = req.body;

        const user = await User.findOne({
            where: { id: userId }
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

        return res.json(user);
    } catch (err) {
        return handlingError(res, err, 'Failed to update user');
    }
};
