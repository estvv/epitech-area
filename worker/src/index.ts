import { redisClient, connectRedis } from "./client.js";
import { reactions } from "./reactions.js";
import { Event } from "./types.js";

async function processEvent(eventStr: string) {
	const event: Event = JSON.parse(eventStr);

	if (reactions[event.reactionType]) {
		await reactions[event.reactionType](event.payload);
	} else {
		console.log("Unknown reaction", event.reactionType);
	}
}

async function runWorker() {
	await connectRedis();

	while (true) {
		const eventStr = await redisClient.rPop("event_queue");

		if (eventStr) {
			await processEvent(eventStr.toString());
		} else {
			await new Promise((r) => setTimeout(r, 500));
		}
	}
}

runWorker();
