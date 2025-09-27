import express from 'express';
import { reactionTrigger } from '../controllers/reactionController.js';

const router = express.Router();

router.post('/:reactionId', reactionTrigger);

export default router;
