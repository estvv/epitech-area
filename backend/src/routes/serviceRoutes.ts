import express from 'express';
import { getServices, getServiceDetailById, getServiceActionsById, getServiceReactionsById } from '../controllers/serviceController.js';

const router = express.Router();

// Services
router.get('/', getServices);
router.get('/:serviceCode', getServiceDetailById);
router.get('/:serviceCode/actions', getServiceActionsById);
router.get('/:serviceCode/reactions', getServiceReactionsById);

export default router;
