import { Request, Response, NextFunction } from 'express';

// Types
import { IService, ServiceRequest } from '@/types/services.js';
import { ActionCatalogAttributes } from '@/types/action/actionCatalog.js';
import { ReactionCatalogAttributes } from '@/types/reaction/reactionCatalog.js';

// Models
import Service from '@/models/service.js';
import AvailableActions from '@/models/actionCatalog.js';
import AvailableReactions from '@/models/reactionCatalog.js';

// Controllers
import GithubService from '@/controllers/services/githubServiceController.js';
import SpotifyService from '@/controllers/services/spotifyServiceController.js';
import GoogleService from '@/controllers/services/googleServiceController.js';

// Utils
import handlingError from '@/utils/handlingErrors.js';

// Variables
const services: Record<string, IService> = {
    spotify: new SpotifyService(),
    google: new GoogleService(),
    github: new GithubService()
};

interface WebhookParams {
    [key: string]: string;
}

// Utils
function getService(serviceName: string): IService | null {
    return services[serviceName.toLowerCase()] || null;
}

// Services
export const serviceLogin = async (req: ServiceRequest, res: Response, next: NextFunction) => {
    const { code } = req.params;
    const service = getService(code);

    if (!service) {
        return res.status(404).json({ error: `Service '${code}' not found` });
    }
    try {
        await service.login(req, res, next);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, `Login failed ${code}`);
    }
};

export const serviceCallback = async (req: ServiceRequest, res: Response) => {
    const { code } = req.params;
    const service = getService(code);

    if (!service) {
        return res.status(404).json({ error: `Service '${code}' not found` });
    }
    try {
        await service.callback(req, res);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, `Callback failed ${code}`);
    }
};

export const serviceRefreshToken = async (req: ServiceRequest, res: Response) => {
    const { code } = req.params;
    const service = getService(code);

    if (!service) {
        return res.status(404).json({ error: `Service '${code}' not found` });
    }
    try {
        await service.refreshToken(req, res);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, `Refresh failed ${code}`);
    }
};

export const serviceLogout = async (req: ServiceRequest, res: Response) => {
    const { code } = req.params;
    const service = getService(code);

    if (!service) {
        return res.status(404).json({ error: `Service '${code}' not found` });
    }
    try {
        await service.logout(req, res);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, `Logout failed ${code}`);
    }
};

export const getServices = async (_: ServiceRequest, res: Response) => {
    try {
        const serv = await Service.findAll();

        return res.status(200).json(serv);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, 'Error fetching services.');
    }
};

export const getServiceDetailById = async (req: ServiceRequest, res: Response) => {
    const { code } = req.params;

    try {
        const service = await Service.findOne({
            where: { code }
        });

        return res.status(200).json(service);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, `Error fetching service ${code}`);
    }
};

export const getServiceActionsById = async (req: ServiceRequest, res: Response) => {
    const { code } = req.params;

    try {
        const service = await Service.findOne({
            where: { code }
        });

        if (!service) {
            return res.status(404).json({ message: 'Service not found' });
        }

        const actions = await AvailableActions.findAll({
            where: { service_code: code }
        });

        const transformedActions = actions.map((action: ActionCatalogAttributes, index: number) => {
            const namePart = action.code.split('.').pop() || action.code;
            const name = namePart
                .replace(/([A-Z])/g, ' $1')
                .replace(/^./, (str: string) => str.toUpperCase())
                .trim();

            return {
                id: index + 1,
                code: action.code,
                name: action.description || name,
                description: action.description,
                service_id: service.code,
                service: {
                    id: service.code,
                    code: service.code,
                    name: service.name
                },
                icon: '⚡',
                payload_schema: action.payload_schema,
                result_schema: action.result_schema
            };
        });

        return res.status(200).json(transformedActions);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, `Error fetching actions of service ${code}`);
    }
};

export const getServiceReactionsById = async (req: ServiceRequest, res: Response) => {
    const { code } = req.params;

    try {
        const service = await Service.findOne({
            where: { code }
        });

        if (!service) {
            return res.status(404).json({ message: 'Service not found' });
        }

        const reactions = await AvailableReactions.findAll({
            where: { service_code: code }
        });

        const transformedReactions = reactions.map((reaction: ReactionCatalogAttributes, index: number) => {
            const namePart = reaction.code.split('.').pop() || reaction.code;
            const name = namePart
                .replace(/([A-Z])/g, ' $1')
                .replace(/^./, (str: string) => str.toUpperCase())
                .trim();

            return {
                id: index + 1,
                code: reaction.code,
                name: reaction.description || name,
                description: reaction.description,
                service_id: service.code,
                service: {
                    id: service.code,
                    code: service.code,
                    name: service.name
                },
                icon: '⚡',
                payload_schema: reaction.payload_schema,
                result_schema: reaction.result_schema
            };
        });

        return res.status(200).json(transformedReactions);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return handlingError(res, err.message);
        }
        return handlingError(res, `Error fetching reactions of service ${code}`);
    }
};

export const serviceWebhookReceive = async (req: Request<WebhookParams>, res: Response) => {
    const { code } = req.params;
    const service = getService(code);

    if (!service || !service.webhookReceive) {
        return res.status(404).json({ error: `Service '${code}' not found or does not support webhooks` });
    }
    try {
        await service.webhookReceive(req, res);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};
