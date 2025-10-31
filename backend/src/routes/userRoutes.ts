import express from 'express';

// Middlewares
import { authenticateToken, authenticateAdminToken } from '../middlewares/authMiddleware.js';

// Controllers
import {
    getUserProfile,
    updateUserProfile,
    getUsersAsAdmin,
    createUserAsAdmin,
    getUserByIdAsAdmin,
    updateUserByIdAsAdmin,
    deleteUserAsAdmin,
    patchUserProfile,
    getUserServices
} from '../controllers/userController.js';

const router = express.Router();

// User
router.get('/me', authenticateToken, getUserProfile);
router.put('/me', authenticateToken, updateUserProfile);
router.patch('/me', authenticateToken, patchUserProfile);
router.get('/services', authenticateToken, getUserServices);

router.get('/', authenticateAdminToken, getUsersAsAdmin);
router.post('/', authenticateAdminToken, createUserAsAdmin);
router.get('/:id', authenticateAdminToken, getUserByIdAsAdmin);
router.put('/:id', authenticateAdminToken, updateUserByIdAsAdmin);
router.delete('/:id', authenticateAdminToken, deleteUserAsAdmin);

export default router;
