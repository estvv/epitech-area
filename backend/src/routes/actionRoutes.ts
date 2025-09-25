import express from 'express';
import { actionTriggering } from '../controllers/actionController.js';

const router = express.Router();

router.post('/:actionId', actionTriggering);

export default router;
