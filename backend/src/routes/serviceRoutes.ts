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
    serviceLogout,
    serviceDisconnect,
    saveApiKey,
    serviceWebhookReceive
} from '../controllers/serviceController.js';

const router = express.Router();

router.get('/', authenticateToken, getServices);
router.get('/:code', authenticateToken, getServiceDetailById);
router.get('/:code/actions', authenticateToken, getServiceActionsById);
router.get('/:code/reactions', authenticateToken, getServiceReactionsById);
router.get('/:code/login', serviceLogin);
router.get('/:code/callback', serviceCallback);
router.get('/:code/refresh_token', serviceRefreshToken);
router.get('/:code/logout', authenticateToken, serviceLogout);
router.delete('/:code/disconnect', authenticateToken, serviceDisconnect);
router.post('/:code/api-key', authenticateToken, saveApiKey);
router.post('/:code/webhook/receive', serviceWebhookReceive);

export default router;
