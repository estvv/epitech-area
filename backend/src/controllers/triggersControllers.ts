import { redisClient } from "../client.js";
import { actions } from "../actions.js";

// export async function pollTrigger(req, res) {
//   const { service, actionId } = req.params;
//   const key = `trigger:${service}:${actionId}`;

//   console.log(`Polling trigger: service=${service}, action=${actionId}`);

//   try {
//     const alreadyPushed = await redisClient.get(key);

//     if (alreadyPushed) {
//       return res.status(204).json({});
//     }

//     const eventPayload = { from: "exemple@test.com", subject: "Hello", body: "Test" };
//     const event = actions.mail_received(eventPayload);

//     await redisClient.lPush("event_queue", JSON.stringify(event));
//     await redisClient.set(key, "1");

//     console.log('Watcher polling: pushed event to Redis', event);

//     res.status(200).json({ status: "ok", service, actionId, event });
//   } catch (err) {
//     console.error("Redis push failed", err);
//     res.status(500).json({ error: "Redis push failed" });
//   }
// }

export async function manualTrigger(req, res) {
  const { service, actionId } = req.params;
  const payload = req.body;

  if (!payload || Object.keys(payload).length === 0)
    return res.status(400).json({ error: "Payload required" });

  const event = actions.mail_received(payload);
  await redisClient.lPush("watcher_queue", JSON.stringify(event));
  console.log("Backend: pushed event to watcher_queue", event);

  res.status(201).json({ status: "ok", service, actionId, event });
}
