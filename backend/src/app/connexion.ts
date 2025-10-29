import dotenv from 'dotenv';
import { Redis } from 'ioredis';
import models from '@/models/index.js';

dotenv.config();

export async function initDb() {
    await models.sequelize.authenticate();
    return models.sequelize;
}

export async function initRedis(): Promise<Redis> {
    const url = process.env.REDIS_URL!;
    const client = new Redis(url);
    return client;
}

export { models };
