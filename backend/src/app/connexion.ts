import dotenv from 'dotenv';
import { Redis } from 'ioredis';
import models from '@/models/index.js';
import sequelize from '@/config/database.js';

dotenv.config();

export async function initDb() {
    await models.sequelize.authenticate();
    await sequelize.sync({ force: true });
    return models.sequelize;
}

export async function initRedis(): Promise<Redis> {
    const url = process.env.REDIS_URL!;
    const client = new Redis(url);
    return client;
}

export { models };
