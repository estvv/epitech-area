import Area from '../models/area.js';

export const getAreas = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized: user not logged in.' });
        }

        const areas = await Area.findAll({
            where: { user_id }
        });

        return res.json(areas);
    } catch (err) {
        console.error('Failed to fetch areas: ', err);
        return res.status(500).json({ error: 'Failed to fetch areas' });
    }
};

export const createArea = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized: user not logged in.' });
        }

        const { name, description, is_enabled } = req.body;

        const newArea = await Area.create({
            user_id,
            name,
            description,
            is_enabled: is_enabled ?? true
        });

        res.status(201).json(newArea);
    } catch (error) {
        console.error('Error creating area:', error);
        res.status(500).json({ message: 'Error creating area' });
    }
};
