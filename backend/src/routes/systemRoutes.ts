import express from 'express';

const router = express.Router();

// router.get("/about.json");

router.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
});

// router.get("/ready");
// router.get("/time");
// router.get("/version");

export default router;
