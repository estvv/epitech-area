import express from "express";
import { redisClient } from "../client.js";
import { actions } from "../actions.js";

const router = express.Router();

router.post("/trigger-mail", async (req, res) => {
  const { from, subject, body } = req.body;

  const event = actions.mail_received({ from, subject, body });

  await redisClient.lPush("event_queue", JSON.stringify(event));

  res.send({ status: "Trigger sent to the Worker", event });
});

export default router;
