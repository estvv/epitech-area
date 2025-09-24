import { createClient } from 'redis'

const REDIS_URL = process.env.REDIS_URL;
const POLL_INTERVAL_MS = Number(process.env.POLL_INTERVAL_MS || 5000);

async function startWatcher() {
  const client = createClient({ url: REDIS_URL });
  await client.connect();

  console.log("Watcher connected to Redis");

  while (true) {
    const rawEvent = await client.rPop("watcher_queue");

    if (!rawEvent) {
      await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
      continue;
    }

    const event = JSON.parse(rawEvent.toString());
    console.log("Watcher: got event from queue", event);

    await client.lPush("event_queue", JSON.stringify(event));
    console.log("Watcher: pushed event to event_queue for workers");
  }
}

startWatcher().catch((e) => console.error(e));
