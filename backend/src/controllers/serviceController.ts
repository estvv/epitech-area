import { NextFunction, Request, Response } from 'express';
import { IService } from '../types/services.js';
import Service from '../models/service.js';
import AvailableActions from '../models/actionCatalog.js';
import AvailableReactions from '../models/reactionCatalog.js';
import GithubService from './services/githubServiceController.js';
import SpotifyService from './services/spotifyServiceController.js';
import GoogleService from './services/googleServiceController.js';

const services: Record<string, IService> = {
    spotify: new SpotifyService(),
    google: new GoogleService(),
    github: new GithubService()
};

interface WebhookParams {
    [key: string]: string;
}

function getService(serviceName: string): IService | null {
    return services[serviceName.toLowerCase()] || null;
}

// export async function connectService(req: Request, res: Response) {
export const serviceLogin = async (req: any, res: any, next: NextFunction) => {
    const { code } = req.params;
    const service = getService(code);

    if (!service) {
        return res.status(404).json({ error: `Service '${code}' not found` });
    }
    try {
        await service.login(req, res, next);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

export const serviceCallback = async (req: any, res: any) => {
    const { code } = req.params;
    const service = getService(code);

    if (!service) {
        return res.status(404).json({ error: `Service '${code}' not found` });
    }
    try {
        await service.callback(req, res);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

export const serviceRefreshToken = async (req: any, res: any) => {
    const { code } = req.params;
    const service = getService(code);

    if (!service) {
        return res.status(404).json({ error: `Service '${code}' not found` });
    }
    try {
        await service.refreshToken(req, res);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

export const serviceLogout = async (req: any, res: any) => {
    const { code } = req.params;
    const service = getService(code);

    if (!service) {
        return res.status(404).json({ error: `Service '${code}' not found` });
    }
    try {
        await service.logout(req, res);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

export const getServices = async (req: any, res: any) => {
    try {
        const serv = await Service.findAll();

        res.status(200).json(serv);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching services' });
        console.error('Error fetching services:', error);
    }
};

export const getServiceDetailById = async (req: any, res: any) => {
    try {
        const { code } = req.params;

        const service = await Service.findOne({
            where: { code }
        });

        res.status(200).json(service);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching service' });
        console.error('Error fetching service:', error);
    }
};

export const getServiceActionsById = async (req: any, res: any) => {
    try {
        const { code } = req.params;

        const service = await Service.findOne({
            where: { code }
        });

        if (!service) {
            return res.status(404).json({ message: 'Service not found' });
        }

        const actions = await AvailableActions.findAll({
            where: { service_code: code }
        });

        const transformedActions = actions.map((action: any, index: number) => {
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
                output_schema: action.output_schema
            };
        });

        res.status(200).json(transformedActions);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching actions service' });
        console.error('Error fetching actions service:', error);
    }
};

export const getServiceReactionsById = async (req: any, res: any) => {
    try {
        const { code } = req.params;

        const service = await Service.findOne({
            where: { code }
        });

        if (!service) {
            return res.status(404).json({ message: 'Service not found' });
        }

        const reactions = await AvailableReactions.findAll({
            where: { service_code: code }
        });

        // Transform reactions to match frontend expectations
        const transformedReactions = reactions.map((reaction: any, index: number) => {
            // Extract name from code (e.g., "gmail.sendMail" -> "Send Mail")
            const namePart = reaction.code.split('.').pop() || reaction.code;
            const name = namePart
                .replace(/([A-Z])/g, ' $1')
                .replace(/^./, (str: string) => str.toUpperCase())
                .trim();

            return {
                id: index + 1, // Generate a temporary ID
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
                output_schema: reaction.output_schema
            };
        });

        res.status(200).json(transformedReactions);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching reactions service' });
        console.error('Error fetching reactions service:', error);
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
