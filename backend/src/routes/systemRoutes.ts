import express from 'express';

// Controllers
import { getHealth, getReady, getTime, getVersion, getAbout } from '../controllers/systemController.js';

const router = express.Router();

router.get('/health', getHealth);
router.get('/ready', getReady);
router.get('/time', getTime);
router.get('/version', getVersion);
router.get('/about.json', getAbout);

export default router;
