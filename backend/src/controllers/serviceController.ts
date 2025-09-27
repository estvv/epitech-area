import Service from '../models/service.js';
import AvailableActions from '../models/actionCatalog.js';
import AvailableReactions from '../models/reactionCatalog.js';

export const getServices = async (req: any, res: any) => {
    try {
        const services = await Service.findAll();

        res.status(200).json(services);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching services' });
        console.error('Error fetching services:', error);
    }
};

export const getServiceDetailById = async (req: any, res: any) => {
    try {
        const { serviceCode } = req.params;

        const service = await Service.findOne({
            where: { code: serviceCode }
        });

        res.status(200).json(service);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching service' });
        console.error('Error fetching service:', error);
    }
};

export const getServiceActionsById = async (req: any, res: any) => {
    try {
        const { serviceCode } = req.params;

        const services = await AvailableActions.findAll({
            where: { service_code: serviceCode }
        });

        res.status(200).json(services);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching actions service' });
        console.error('Error fetching actions service:', error);
    }
};

export const getServiceReactionsById = async (req: any, res: any) => {
    try {
        const { serviceCode } = req.params;

        const services = await AvailableReactions.findAll({
            where: { service_code: serviceCode }
        });

        res.status(200).json(services);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching reactions service' });
        console.error('Error fetching reactions service:', error);
    }
};
