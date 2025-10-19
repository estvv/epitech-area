import User from '../models/user.js';
import Area from '../models/area.js';
import Action from '../models/action.js';
import Reaction from '../models/reaction.js';
import Service from '../models/service.js';
import Key from '../models/key.js';
import handlingError from '../utils/handlingErrors.js';
import { Op } from 'sequelize';

// Dashboard statistics
export const getDashboardStats = async (req: any, res: any) => {
    try {
        const totalUsers = await User.count();
        const adminUsers = await User.count({ where: { role: 'admin' } });
        const confirmedUsers = await User.count({ where: { isEmailConfirmed: true } });
        const usersWithGoogle = await User.count({ where: { google_id: { [Op.ne]: null } } });
        const usersWithGithub = await User.count({ where: { github_id: { [Op.ne]: null } } });

        const totalAreas = await Area.count();
        const enabledAreas = await Area.count({ where: { is_enabled: true } });
        const disabledAreas = await Area.count({ where: { is_enabled: false } });

        const totalActions = await Action.count();
        const totalReactions = await Reaction.count();

        const totalServices = await Service.count();
        const totalKeys = await Key.count();

        // Get recent users (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const recentUsers = await User.count({
            where: {
                createdAt: {
                    [Op.gte]: sevenDaysAgo
                }
            }
        });

        // Get recent areas (last 7 days)
        const recentAreas = await Area.count({
            where: {
                createdAt: {
                    [Op.gte]: sevenDaysAgo
                }
            }
        });

        // Get areas by user (top 10 users with most areas)
        const areasByUser = await Area.findAll({
            attributes: [
                'user_id',
                [User.sequelize!.fn('COUNT', User.sequelize!.col('id')), 'area_count']
            ],
            group: ['user_id'],
            order: [[User.sequelize!.fn('COUNT', User.sequelize!.col('id')), 'DESC']],
            limit: 10,
            raw: true
        });

        return res.json({
            users: {
                total: totalUsers,
                admins: adminUsers,
                confirmed: confirmedUsers,
                withGoogle: usersWithGoogle,
                withGithub: usersWithGithub,
                recentlyJoined: recentUsers
            },
            areas: {
                total: totalAreas,
                enabled: enabledAreas,
                disabled: disabledAreas,
                recentlyCreated: recentAreas
            },
            actions: {
                total: totalActions
            },
            reactions: {
                total: totalReactions
            },
            services: {
                total: totalServices,
                totalConnections: totalKeys
            },
            topUsers: areasByUser
        });
    } catch (err) {
        return handlingError(res, err, 'Failed to fetch dashboard statistics');
    }
};

// Get all areas (admin view)
export const getAllAreasAsAdmin = async (req: any, res: any) => {
    try {
        const { page = 1, limit = 20, search = '', status = 'all' } = req.query;

        const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

        const whereClause: any = {};

        if (search) {
            whereClause.name = {
                [Op.like]: `%${search}%`
            };
        }

        if (status === 'enabled') {
            whereClause.is_enabled = true;
        } else if (status === 'disabled') {
            whereClause.is_enabled = false;
        }

        const { rows: areas, count } = await Area.findAndCountAll({
            where: whereClause,
            limit: parseInt(limit as string),
            offset,
            order: [['createdAt', 'DESC']],
            include: [
                {
                    model: User,
                    attributes: ['id', 'name', 'email']
                }
            ]
        });

        return res.json({
            areas,
            pagination: {
                total: count,
                page: parseInt(page as string),
                limit: parseInt(limit as string),
                totalPages: Math.ceil(count / parseInt(limit as string))
            }
        });
    } catch (err) {
        return handlingError(res, err, 'Failed to fetch areas');
    }
};

export const getAreaByIdAsAdmin = async (req: any, res: any) => {
    try {
        const { id } = req.params;

        const area = await Area.findByPk(id, {
            include: [
                {
                    model: User,
                    attributes: ['id', 'name', 'email']
                }
            ]
        });

        if (!area) {
            return res.status(404).json({ error: 'Area not found' });
        }

        const [actions, reactions] = await Promise.all([
            Action.findAll({ where: { area_id: id } }),
            Reaction.findAll({ where: { area_id: id } })
        ]);

        return res.json({
            area,
            actions,
            reactions
        });
    } catch (err) {
        return handlingError(res, err, 'Failed to fetch area details');
    }
};

export const deleteAreaAsAdmin = async (req: any, res: any) => {
    try {
        const { id } = req.params;

        const area = await Area.findByPk(id);
        if (!area) {
            return res.status(404).json({ error: 'Area not found' });
        }

        await area.destroy();
        return res.json({ message: 'Area deleted successfully' });
    } catch (err) {
        return handlingError(res, err, 'Failed to delete area');
    }
};

export const toggleAreaStatusAsAdmin = async (req: any, res: any) => {
    try {
        const { id } = req.params;
        const { is_enabled } = req.body;

        const area = await Area.findByPk(id);
        if (!area) {
            return res.status(404).json({ error: 'Area not found' });
        }

        await area.update({ is_enabled });
        return res.json(area);
    } catch (err) {
        return handlingError(res, err, 'Failed to toggle area status');
    }
};

export const getAllServicesAsAdmin = async (req: any, res: any) => {
    try {
        const services = await Service.findAll();

        const servicesWithStats = await Promise.all(
            services.map(async (service) => {
                const connectionCount = await Key.count({
                    where: { service_code: service.code }
                });

                return {
                    ...service.toJSON(),
                    connectionCount
                };
            })
        );

        return res.json(servicesWithStats);
    } catch (err) {
        return handlingError(res, err, 'Failed to fetch services');
    }
};

export const getServiceByCodeAsAdmin = async (req: any, res: any) => {
    try {
        const { code } = req.params;

        const service = await Service.findByPk(code);
        if (!service) {
            return res.status(404).json({ error: 'Service not found' });
        }

        const keys = await Key.findAll({
            where: { service_code: code },
            include: [
                {
                    model: User,
                    attributes: ['id', 'name', 'email']
                }
            ]
        });

        return res.json({
            service,
            connections: keys
        });
    } catch (err) {
        return handlingError(res, err, 'Failed to fetch service details');
    }
};

export const getActivityLogs = async (req: any, res: any) => {
    try {
        const { limit = 50 } = req.query;

        const recentAreas = await Area.findAll({
            limit: parseInt(limit as string) / 2,
            order: [['createdAt', 'DESC']],
            include: [
                {
                    model: User,
                    attributes: ['id', 'name', 'email']
                }
            ]
        });

        const recentUsers = await User.findAll({
            limit: parseInt(limit as string) / 2,
            order: [['createdAt', 'DESC']],
            attributes: ['id', 'name', 'email', 'role', 'createdAt']
        });

        const activities = [
            ...recentAreas.map((area: any) => ({
                type: 'area_created',
                timestamp: area.createdAt,
                data: {
                    area: { id: area.id, name: area.name },
                    user: area.User
                }
            })),
            ...recentUsers.map((user: any) => ({
                type: 'user_registered',
                timestamp: user.createdAt,
                data: {
                    user: { id: user.id, name: user.name, email: user.email, role: user.role }
                }
            }))
        ];

        activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

        return res.json(activities.slice(0, parseInt(limit as string)));
    } catch (err) {
        return handlingError(res, err, 'Failed to fetch activity logs');
    }
};

