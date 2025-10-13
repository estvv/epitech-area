import { createClient } from 'redis';

export const redisClient = createClient({ url: process.env.REDIS_URL as string });

export async function connectRedis() {
    await redisClient.connect();
    console.log('The connexion to Redis is successfull');
}
