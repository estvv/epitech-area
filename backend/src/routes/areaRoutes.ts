import express from 'express';

// Middlewares
import { authenticateToken } from '@/middlewares/authMiddleware.js';

// Controllers
import {
    getAreas,
    createArea,
    updateAreaById,
    deleteAreaById,
    getAreaActionsAndReactionsById,
    enableAreaById,
    disableAreaById,
    getActionsList,
    getAreaActionsById,
    createAreaAction,
    getAreaActionById,
    updateAreaActionById,
    deleteAreaActionById,
    getReactionsList,
    getAreaReactionsById,
    createAreaReaction,
    getAreaReactionById,
    updateAreaReactionById,
    deleteAreaReactionById
} from '@/controllers/areaController.js';

const router = express.Router();

router.get('/', authenticateToken, getAreas);
router.post('/', authenticateToken, createArea);

router.get('/:id', authenticateToken, getAreaActionsAndReactionsById);
router.put('/:id', authenticateToken, updateAreaById);
router.delete('/:id', authenticateToken, deleteAreaById);

router.post('/:id/enable', authenticateToken, enableAreaById);
router.post('/:id/disable', authenticateToken, disableAreaById);

// Actions
router.get('/all/actions', getActionsList); // TODO: add authentication and check if service is available for the user
router.get('/:id/actions', authenticateToken, getAreaActionsById);
router.get('/:id/actions/:action_id', authenticateToken, getAreaActionById);
router.post('/:id/actions', authenticateToken, createAreaAction);
router.put('/:id/actions/:action_id', authenticateToken, updateAreaActionById);
router.delete('/:id/actions/:action_id', authenticateToken, deleteAreaActionById);

// Reactions
router.get('/all/reactions', getReactionsList); // TODO: add authentication and check if service is available for the user
router.get('/:id/reactions', authenticateToken, getAreaReactionsById);
router.get('/:id/reactions/:reaction_id', authenticateToken, getAreaReactionById);
router.post('/:id/reactions', authenticateToken, createAreaReaction);
router.put('/:id/reactions/:reaction_id', authenticateToken, updateAreaReactionById);
router.delete('/:id/reactions/:reaction_id', authenticateToken, deleteAreaReactionById);

export default router;
