import { Response } from 'express';
import {
    AreaRequest,
    CreateAreaRequest,
    UpdateAreaRequest,
    DeleteAreaRequest,
    GetAreaRequest
} from '@/types/area.js';

import {
    GetActionRequest,
    GetActionsRequest,
    CreateActionRequest,
    UpdateActionRequest,
    DeleteActionRequest
} from '@/types/action.js';

import {
    GetReactionRequest,
    GetReactionsRequest,
    CreateReactionRequest,
    UpdateReactionRequest,
    DeleteReactionRequest
} from '@/types/reaction.js';

import Area from '../models/area.js';
import Action from '../models/action.js';
import Reaction from '../models/reaction.js';
import handlingError from '../utils/handlingErrors.js';

// Utils
async function findAreaByIdAndUserId(areaId: number | string, userId: number) {
    return Area.findOne({ where: { id: areaId, user_id: userId } });
}

async function findActionByIdAndAreaId(actionId: number | string, areaId: number | string) {
    return Action.findOne({ where: { id: actionId, area_id: areaId } });
}

async function findReactionByIdAndAreaId(reactionId: number | string, areaId: number | string) {
    return Reaction.findOne({ where: { id: reactionId, area_id: areaId } });
}

// AREAs
export const getAreas = async (req: AreaRequest, res: Response) => {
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

export const createArea = async (req: CreateAreaRequest, res: Response) => {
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

        return res.status(201).json(newArea);
    } catch (err) {
        return handlingError(res, err, 'Error creating area');
    }
};

export const getAreaActionsAndReactionsById = async (req: GetAreaRequest, res: Response) => {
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

        const [actions, reactions] = await Promise.all([
            Action.findAll({ where: { area_id: id } }),
            Reaction.findAll({ where: { area_id: id } })
        ]);

        return res.json({ area, actions, reactions });
    } catch (err) {
        return handlingError(res, err, 'Error fetching actions and reactions for area');
    }
};

export const updateAreaById = async (req: UpdateAreaRequest, res: Response) => {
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

export const deleteAreaById = async (req: DeleteAreaRequest, res: Response) => {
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

export const enableAreaById = async (req: GetAreaRequest, res: Response) => {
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

export const disableAreaById = async (req: GetAreaRequest, res: Response) => {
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
export const getAreaActionsById = async (req: GetActionsRequest, res: any) => {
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

export const createAreaAction = async (req: CreateActionRequest, res: any) => {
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

export const getAreaActionById = async (req: GetActionRequest, res: any) => {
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

export const updateAreaActionById = async (req: UpdateActionRequest, res: any) => {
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

export const deleteAreaActionById = async (req: DeleteActionRequest, res: any) => {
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
export const getAreaReactionsById = async (req: GetReactionsRequest, res: Response) => {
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

export const createAreaReaction = async (req: CreateReactionRequest, res: Response) => {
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

export const getAreaReactionById = async (req: GetReactionRequest, res: Response) => {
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

export const updateAreaReactionById = async (req: UpdateReactionRequest, res: Response) => {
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

export const deleteAreaReactionById = async (req: DeleteReactionRequest, res: Response) => {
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
