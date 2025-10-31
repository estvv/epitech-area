import request from 'supertest';
// eslint-disable-next-line
import { describe, it, expect } from 'vitest';
// eslint-disable-next-line
import app from '@/app.js';

describe('System endpoints', () => {
    it('GET /health', async () => {
        const res = await request(app).get('/health');
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ status: 'ok' });
    });

    it('GET /ready', async () => {
        const res = await request(app).get('/ready');
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ ready: true });
    });

    it('GET /time', async () => {
        const res = await request(app).get('/time');
        expect(res.status).toBe(200);
        expect(new Date(res.body.time).toISOString()).toBe(res.body.time);
    });

    it('GET /version', async () => {
        process.env.APP_VERSION = '1.2.3';
        const res = await request(app).get('/version');
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ version: '1.2.3' });
    });

    it('GET /about.json', async () => {
        const res = await request(app).get('/about.json');
        expect(res.status).toBe(200);
        expect(res.body.client).toHaveProperty('host');
        expect(res.body.server).toHaveProperty('current_time');
        expect(typeof res.body.server.current_time).toBe('number');
    });
});
