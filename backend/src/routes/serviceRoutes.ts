import express from 'express';

// Middlewares
import { authenticateToken } from '../middlewares/authMiddleware.js';

// Controllers
import {
    getServices,
    getServiceDetailById,
    getServiceActionsById,
    getServiceReactionsById,
    serviceLogin,
    serviceCallback,
    serviceRefreshToken,
    serviceLogout,
    serviceWebhookReceive
} from '../controllers/serviceController.js';

const router = express.Router();

// Services
router.get('/', authenticateToken, getServices);
router.get('/:code', authenticateToken, getServiceDetailById);
router.get('/:code/actions', authenticateToken, getServiceActionsById);
router.get('/:code/reactions', authenticateToken, getServiceReactionsById);
router.get('/:code/login', serviceLogin);
router.get('/:code/callback', serviceCallback);
router.get('/:code/refresh_token', serviceRefreshToken);
router.get('/:code/logout', authenticateToken, serviceLogout);
router.post('/:code/webhook/receive', serviceWebhookReceive);

export default router;
