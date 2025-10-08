import { NextFunction } from 'express';
import { IService } from '../types/services.js';
import Service from '../models/service.js';
import AvailableActions from '../models/actionCatalog.js';
import AvailableReactions from '../models/reactionCatalog.js';
import SpotifyService from './services/spotifyServiceController.js';
import GoogleService from './services/googleServiceController.js';
import MicrosoftService from './services/microsoftServiceController.js';

const services: Record<string, IService> = {
    spotify: new SpotifyService(),
    google: new GoogleService(),
    microsoft: new MicrosoftService()
};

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

        const serv = await AvailableActions.findAll({
            where: { service_code: code }
        });

        res.status(200).json(serv);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching actions service' });
        console.error('Error fetching actions service:', error);
    }
};

export const getServiceReactionsById = async (req: any, res: any) => {
    try {
        const { code } = req.params;

        const serv = await AvailableReactions.findAll({
            where: { service_code: code }
        });

        res.status(200).json(serv);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching reactions service' });
        console.error('Error fetching reactions service:', error);
    }
};
