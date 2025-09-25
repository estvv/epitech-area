import dotenv from 'dotenv';
import models from '../models/index.js';
import { createClient } from 'redis';

dotenv.config();

export async function initDb() {
    await models.sequelize.authenticate();
    return models.sequelize;
}

export async function initRedis() {
    const url = process.env.REDIS_URL!;
    const client = createClient({ url });
    await client.connect();
    return client;
}

export { models };
