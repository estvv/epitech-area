import express from 'express';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import {
    getServices,
    getServiceDetailById,
    getServiceActionsById,
    getServiceReactionsById,
    serviceLogin,
    serviceCallback,
    serviceRefreshToken,
    serviceLogout
} from '../controllers/serviceController.js';

const router = express.Router();

// Services
router.get('/', authenticateToken, getServices);
router.get('/:code', authenticateToken, getServiceDetailById);
router.get('/:code/actions', authenticateToken, getServiceActionsById);
router.get('/:code/reactions', authenticateToken, getServiceReactionsById);
router.get('/:code/login', authenticateToken, serviceLogin);
router.get('/:code/callback', authenticateToken, serviceCallback);
router.get('/:code/refresh_token', authenticateToken, serviceRefreshToken);
router.get('/:code/logout', authenticateToken, serviceLogout);

export default router;
