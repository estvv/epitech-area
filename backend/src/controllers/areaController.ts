import { Response } from 'express';

// Types
import { AuthRequest } from '@/types/authentification.js';
import { CreateAreaRequest, UpdateAreaRequest, DeleteAreaRequest, GetAreaRequest } from '@/types/area.js';
import { GetActionRequest, GetActionsRequest, CreateActionRequest, UpdateActionRequest, DeleteActionRequest } from '@/types/action/action.js';
import {
    GetReactionRequest,
    GetReactionsRequest,
    CreateReactionRequest,
    UpdateReactionRequest,
    DeleteReactionRequest
} from '@/types/reaction/reaction.js';
import { ActionCatalogAttributes } from '@/types/action/actionCatalog.js';
import { ReactionCatalogAttributes } from '@/types/reaction/reactionCatalog.js';

// Models
import Area from '@/models/area.js';
import Action from '@/models/action.js';
import Reaction from '@/models/reaction.js';
import ActionCatalog from '@/models/actionCatalog.js';
import ReactionCatalog from '@/models/reactionCatalog.js';

import handlingError from '@/utils/handlingErrors.js';
import deleteGitHubWebhook from '@/utils/githubUtils/githubWebhookDelete.js';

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
export const getAreas = async (req: AuthRequest, res: Response) => {
    try {
        const user_id = req.user?.user_id;

        if (!user_id) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const areas = await Area.findAll({
            where: { user_id }
        });

        return res.status(200).json(areas);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to fetch areas');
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
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Error creating area');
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

        const [actions, reactions] = await Promise.all([Action.findAll({ where: { area_id: id } }), Reaction.findAll({ where: { area_id: id } })]);

        return res.status(200).json({ area, actions, reactions });
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Error fetching actions and reactions for area');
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
        return res.status(200).json(area);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to update area');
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
        const actions = await Action.findAll({ where: { area_id: id } });

        actions.forEach(async action => {
            if (action.webhook_id) {
                await deleteGitHubWebhook(req, action);
            }
        });
        await area.destroy();
        return res.status(200).json({ message: 'Area deleted successfully' });
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to delete area');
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
        return res.status(200).json(area);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to enable area');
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
        return res.status(200).json(area);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to disable area');
    }
};

// Actions
export const getActionsList = async (req: AuthRequest, res: Response) => {
    try {
        const actionsList = await ActionCatalog.findAll();

        // Group actions by service_code
        const groupedActions = actionsList.reduce((acc: { [key: string]: ActionCatalogAttributes[] }, action) => {
            if (!acc[action.service_code]) {
                acc[action.service_code] = [];
            }
            acc[action.service_code].push(action);
            return acc;
        }, {});

        // Format the response
        const formatted = Object.entries(groupedActions).map(([service, actions]) => ({
            service,
            actions
        }));

        return res.status(200).json(formatted);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to fetch actions list');
    }
};

export const getAreaActionsById = async (req: GetActionsRequest, res: Response) => {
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

        return res.status(200).json(actions);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Error areas action');
    }
};

export const getAreaActionById = async (req: GetActionRequest, res: Response) => {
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

        return res.status(200).json(action);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to fetch action');
    }
};

export const createAreaAction = async (req: CreateActionRequest, res: Response) => {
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
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Error creating action');
    }
};

export const updateAreaActionById = async (req: UpdateActionRequest, res: Response) => {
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
        return res.status(200).json(action);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to update action');
    }
};

export const deleteAreaActionById = async (req: DeleteActionRequest, res: Response) => {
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
        if (action.webhook_id) {
            await deleteGitHubWebhook(req, action);
        }
        await action.destroy();
        return res.status(200).json({ message: 'Area deleted successfully' });
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to delete action');
    }
};

// Reactions
export const getReactionsList = async (req: AuthRequest, res: Response) => {
    try {
        const reactionsList = await ReactionCatalog.findAll();

        // Group reactions by service_code
        const groupedReactions = reactionsList.reduce((acc: { [key: string]: ReactionCatalogAttributes[] }, reaction) => {
            if (!acc[reaction.service_code]) {
                acc[reaction.service_code] = [];
            }
            acc[reaction.service_code].push(reaction);
            return acc;
        }, {});

        // Format the response
        const formatted = Object.entries(groupedReactions).map(([service, reactions]) => ({
            service,
            reactions
        }));

        return res.status(200).json(formatted);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to fetch reactions list');
    }
};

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

        return res.status(200).json(reactions);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to fetch reactions');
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

        return res.status(200).json(reaction);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to fetch reaction');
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
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to create reaction');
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
        return res.status(200).json(reaction);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to update reaction');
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
        return res.status(200).json({ message: 'Reaction deleted successfully' });
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Failed to delete reaction');
    }
};
