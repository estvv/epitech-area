import express from 'express';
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
router.get('/', getServices);
router.get('/:code', getServiceDetailById);
router.get('/:code/actions', getServiceActionsById);
router.get('/:code/reactions', getServiceReactionsById);
router.get('/:code/login', serviceLogin);
router.get('/:code/callback', serviceCallback);
router.get('/:code/refresh_token', serviceRefreshToken);
router.get('/:code/logout', serviceLogout);

export default router;
