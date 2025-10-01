import express from 'express';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import { getUserProfile, updateUserProfile } from '../controllers/userController.js';

const router = express.Router();

// User
router.get('/me', authenticateToken, getUserProfile);
router.put('/me', authenticateToken, updateUserProfile);

export default router;
