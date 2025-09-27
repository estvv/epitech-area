import Area from '../models/area.js';

export const getAreas = async (req: any, res: any) => {
    try {
        const areas = await Area.findAll();

        res.status(200).json(areas);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching areas' });
        console.error('Error fetching areas:', error);
    }
};

export const createArea = async (req: any, res: any) => {
    try {
        const { user_id, name } = req.body;

        const newArea = await Area.create({
            // eslint-disable-next-line camelcase
            user_id,
            name,
            description: req.body.description || '',
            is_enabled: req.body.is_enabled ?? true
        });

        res.status(201).json(newArea);
    } catch (error) {
        res.status(500).json({ message: 'Error creating event' });
        console.error('Error creating event:', error);
    }
};
