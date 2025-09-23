import express from 'express';

const router = express.Router();

router.get('/about.json');
router.get('/health');
router.get('/ready');
router.get('/time');
router.get('/version');

export default router;
