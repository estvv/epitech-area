import { Event } from "./types.js";
import { reactions } from "./reactions.js";
import { createClient } from 'redis';

const REDIS_URL = process.env.REDIS_URL;

async function processEvent(eventStr: string) {
	const event: Event = JSON.parse(eventStr);

	if (reactions[event.reactionType]) {
		await reactions[event.reactionType](event.payload);
	} else {
		console.log("Unknown reaction", event.reactionType);
	}
}

async function runWorker() {
	const client = createClient({ url: REDIS_URL });
	await client.connect();

	while (true) {
		const eventStr = await client.rPop("event_queue");

		if (eventStr) {
			await processEvent(eventStr.toString());
		} else {
			await new Promise((r) => setTimeout(r, 500));
		}
	}
}

runWorker();
