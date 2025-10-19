import Area from '../models/area.js';
import Action from '../models/action.js';
import Reaction from '../models/reaction.js';
import handlingError from '../utils/handlingErrors.js';

// Functions
async function findAreaByIdAndUserId(areaId: number, userId: number) {
    const area = await Area.findOne({
        where: { id: areaId, user_id: userId }
    });

    if (!area) {
        return null;
    }
    return area;
}

async function findActionByIdAndAreaId(actionId: number, areaId: number) {
    const action = await Action.findOne({
        where: { id: actionId, area_id: areaId }
    });

    if (!action) {
        return null;
    }
    return action;
}

async function findReactionByIdAndAreaId(reactionId: number, areaId: number) {
    const reaction = await Reaction.findOne({
        where: { id: reactionId, area_id: areaId }
    });

    if (!reaction) {
        return null;
    }
    return reaction;
}

// Areas
export const getAreas = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const areas = await Area.findAll({
            where: { user_id }
        });

        return res.json(areas);
    } catch (err) {
        return handlingError(res, err, 'Failed to fetch areas');
    }
};

export const createArea = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { name, description, is_enabled } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'name is required' });
        }

        const newArea = await Area.create({
            user_id,
            name,
            description,
            is_enabled: is_enabled ?? true
        });

        res.status(201).json(newArea);
    } catch (err) {
        return handlingError(res, err, 'Error creating area');
    }
};

export const getAreaActionsAndReactionsById = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id } = req.params;

        const area = await findAreaByIdAndUserId(id, user_id);

        if (!area) {
            return res.status(404).json({ error: 'Area not found' });
        }

        const [actions, reactions] = await Promise.all([Action.findAll({ where: { area_id: id } }), Reaction.findAll({ where: { area_id: id } })]);

        return res.json({
            area,
            actions,
            reactions
        });
    } catch (err) {
        return handlingError(res, err, 'Error fetching actions and reactions for area');
    }
};

export const updateAreaById = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id } = req.params;
        const { name, description, is_enabled } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'name is required' });
        }

        const area = await findAreaByIdAndUserId(id, user_id);

        if (!area) {
            return res.status(404).json({ error: 'Area not found' });
        }

        await area.update({ name, description, is_enabled });
        return res.json(area);
    } catch (err) {
        return handlingError(res, err, 'Failed to update area');
    }
};

export const deleteAreaById = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id } = req.params;

        const area = await findAreaByIdAndUserId(id, user_id);

        if (!area) {
            return res.status(404).json({ error: 'Area not found' });
        }

        await area.destroy();
        return res.json({ message: 'Area deleted successfully' });
    } catch (err) {
        return handlingError(res, err, 'Failed to delete area');
    }
};

export const enableAreaById = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id } = req.params;

        const area = await findAreaByIdAndUserId(id, user_id);

        if (!area) {
            return res.status(404).json({ error: 'Area not found' });
        }

        await area.update({ is_enabled: true });
        return res.json(area);
    } catch (err) {
        return handlingError(res, err, 'Failed to enable area');
    }
};

export const disableAreaById = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id } = req.params;

        const area = await findAreaByIdAndUserId(id, user_id);

        if (!area) {
            return res.status(404).json({ error: 'Area not found' });
        }

        await area.update({ is_enabled: false });
        return res.json(area);
    } catch (err) {
        return handlingError(res, err, 'Failed to disable area');
    }
};

// Actions
export const getAreaActionsById = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id } = req.params;

        const area = await findAreaByIdAndUserId(id, user_id);

        if (!area) {
            return res.status(404).json({ error: 'Area not found' });
        }

        const actions = await Action.findAll({
            where: { area_id: id }
        });

        return res.json(actions);
    } catch (err) {
        return handlingError(res, err, 'Error areas action');
    }
};

export const createAreaAction = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id } = req.params;
        const { action_code, payload } = req.body;

        if (!action_code || !payload) {
            return res.status(400).json({ error: 'action_code and payload are required' });
        }

        const area = await findAreaByIdAndUserId(id, user_id);

        if (!area) {
            return res.status(404).json({ error: 'Area not found' });
        }

        const { validatePayload, getActionSchema } = await import('../utils/schemas.js');
        const schema = await getActionSchema(action_code);

        if (schema) {
            const { ok, errors } = validatePayload(schema, payload);
            if (!ok) {
                return res.status(400).json({
                    error: 'Invalid action payload',
                    details: errors?.map((err: any) => `${err.instancePath || err.schemaPath}: ${err.message}`).join(', ')
                });
            }
        }

        const newAction = await Action.create({
            area_id: id,
            action_code,
            payload
        });

        return res.status(201).json(newAction);
    } catch (err) {
        return handlingError(res, err, 'Error creating action');
    }
};

export const getAreaActionById = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id, action_id } = req.params;

        const area = await findAreaByIdAndUserId(id, user_id);

        if (!area) {
            return res.status(404).json({ error: 'Area not found' });
        }

        const action = await findActionByIdAndAreaId(action_id, id);

        if (!action) {
            return res.status(404).json({ error: 'Action not found' });
        }

        return res.json(action);
    } catch (err) {
        return handlingError(res, err, 'Failed to fetch action');
    }
};

export const updateAreaActionById = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id, action_id } = req.params;
        const { action_code, payload } = req.body;

        if (!action_code && !payload) {
            return res.status(400).json({ error: 'action_code or payload are required' });
        }

        const area = await findAreaByIdAndUserId(id, user_id);

        if (!area) {
            return res.status(404).json({ error: 'Area not found' });
        }

        const action = await findActionByIdAndAreaId(action_id, id);

        if (!action) {
            return res.status(404).json({ error: 'Action not found' });
        }

        await action.update({ action_code, payload });
        return res.json(action);
    } catch (err) {
        return handlingError(res, err, 'Failed to update action');
    }
};

export const deleteAreaActionById = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id, action_id } = req.params;

        const area = await findAreaByIdAndUserId(id, user_id);

        if (!area) {
            return res.status(404).json({ error: 'Area not found' });
        }

        const action = await findActionByIdAndAreaId(action_id, id);

        if (!action) {
            return res.status(404).json({ error: 'Action not found' });
        }

        await action.destroy();
        return res.json({ message: 'Area deleted successfully' });
    } catch (err) {
        return handlingError(res, err, 'Failed to delete action');
    }
};

// Reactions
export const getAreaReactionsById = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id } = req.params;

        const area = await findAreaByIdAndUserId(id, user_id);

        if (!area) {
            return res.status(404).json({ error: 'Area not found' });
        }

        const reactions = await Reaction.findAll({
            where: { area_id: id }
        });

        return res.json(reactions);
    } catch (err) {
        return handlingError(res, err, 'Failed to fetch reactions');
    }
};

export const createAreaReaction = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id } = req.params;
        const { reaction_code, payload } = req.body;

        if (!reaction_code || !payload) {
            return res.status(400).json({ error: 'reaction_code and payload are required' });
        }

        const area = await findAreaByIdAndUserId(id, user_id);

        if (!area) {
            return res.status(404).json({ error: 'Area not found' });
        }

        // Validate payload against reaction schema
        const { validatePayload, getReactionSchema } = await import('../utils/schemas.js');
        const schema = await getReactionSchema(reaction_code);

        if (schema) {
            const { ok, errors } = validatePayload(schema, payload);
            if (!ok) {
                return res.status(400).json({
                    error: 'Invalid reaction payload',
                    details: errors?.map((err: any) => `${err.instancePath || err.schemaPath}: ${err.message}`).join(', ')
                });
            }
        }

        const reaction = await Reaction.create({
            area_id: id,
            reaction_code,
            payload
        });

        return res.status(201).json(reaction);
    } catch (err) {
        return handlingError(res, err, 'Failed to create reaction');
    }
};

export const getAreaReactionById = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id, reaction_id } = req.params;

        const area = await findAreaByIdAndUserId(id, user_id);

        if (!area) {
            return res.status(404).json({ error: 'Area not found' });
        }

        const reaction = await findReactionByIdAndAreaId(reaction_id, id);

        if (!reaction) {
            return res.status(404).json({ error: 'Reaction not found' });
        }

        return res.json(reaction);
    } catch (err) {
        return handlingError(res, err, 'Failed to fetch reaction');
    }
};

export const updateAreaReactionById = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id, reaction_id } = req.params;
        const { reaction_code, payload } = req.body;

        if (!reaction_code && !payload) {
            return res.status(400).json({ error: 'reaction_code or payload are required' });
        }

        const area = await findAreaByIdAndUserId(id, user_id);

        if (!area) {
            return res.status(404).json({ error: 'Area not found' });
        }

        const reaction = await findReactionByIdAndAreaId(reaction_id, id);

        if (!reaction) {
            return res.status(404).json({ error: 'Reaction not found' });
        }

        await reaction.update({ reaction_code, payload });
        return res.json(reaction);
    } catch (err) {
        return handlingError(res, err, 'Failed to update reaction');
    }
};

export const deleteAreaReactionById = async (req: any, res: any) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id, reaction_id } = req.params;

        const area = await findAreaByIdAndUserId(id, user_id);

        if (!area) {
            return res.status(404).json({ error: 'Area not found' });
        }

        const reaction = await findReactionByIdAndAreaId(reaction_id, id);

        if (!reaction) {
            return res.status(404).json({ error: 'Reaction not found' });
        }

        await reaction.destroy();
        return res.json({ message: 'Reaction deleted successfully' });
    } catch (err) {
        return handlingError(res, err, 'Failed to delete reaction');
    }
};
