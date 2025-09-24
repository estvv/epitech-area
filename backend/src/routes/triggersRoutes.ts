import express from "express";
import { manualTrigger } from '../controllers/triggersControllers.js'

const router = express.Router();

// router.get("/:service/:actionId", pollTrigger);
router.post("/:service/:actionId", manualTrigger);

export default router;
