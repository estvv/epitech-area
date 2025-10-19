import express from 'express';
import { authenticateAdminToken } from '../middlewares/authMiddleware.js';
import {
    getDashboardStats,
    getAllAreasAsAdmin,
    getAreaByIdAsAdmin,
    deleteAreaAsAdmin,
    toggleAreaStatusAsAdmin,
    getAllServicesAsAdmin,
    getServiceByCodeAsAdmin,
    getActivityLogs
} from '../controllers/adminController.js';

const router = express.Router();

// All routes require admin authentication
router.use(authenticateAdminToken);

// Dashboard statistics
router.get('/stats', getDashboardStats);

// Areas management
router.get('/areas', getAllAreasAsAdmin);
router.get('/areas/:id', getAreaByIdAsAdmin);
router.delete('/areas/:id', deleteAreaAsAdmin);
router.patch('/areas/:id/toggle', toggleAreaStatusAsAdmin);

// Services management
router.get('/services', getAllServicesAsAdmin);
router.get('/services/:code', getServiceByCodeAsAdmin);

// Activity logs
router.get('/activity', getActivityLogs);

export default router;

