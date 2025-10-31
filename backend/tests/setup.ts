import { config } from 'dotenv';

config({ path: '../.env', quiet: true });

process.env.NODE_ENV = 'test';
process.env.DB_URL = `postgres://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`;
