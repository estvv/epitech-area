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
router.get('/:serviceCode', getServiceDetailById);
router.get('/:serviceCode/actions', getServiceActionsById);
router.get('/:serviceCode/reactions', getServiceReactionsById);
router.get('/:serviceCode/login', serviceLogin);
router.get('/:serviceCode/callback', serviceCallback);
router.get('/:serviceCode/refresh_token', serviceRefreshToken);
router.get('/:serviceCode/logout', serviceLogout);

export default router;
