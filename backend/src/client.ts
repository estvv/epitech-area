import { createClient } from 'redis';

export const redisClient = createClient({
    socket: {
        host: process.env.REDIS_HOST,
        port: Number(process.env.REDIS_PORT)
    }
});

export async function connectRedis() {
    await redisClient.connect();
    console.log('The connexion to Redis is successfull');
}
