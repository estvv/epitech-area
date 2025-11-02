import request from 'supertest';
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import app from '@/app.js';
import models from '@/models/index.js';
import axios from 'axios';

vi.mock('axios', () => ({
    default: {
        post: vi.fn().mockResolvedValue({ data: {} }),
        get: vi.fn().mockResolvedValue({ data: {} }),
        delete: vi.fn().mockResolvedValue({ data: {} })
    }
}));

async function seedDatabaseForTest() {
    await models.Service.bulkCreate([{ code: 'system', global_service_code: 'system', name: 'System', auth: 'none' }]);

    await models.ActionCatalog.bulkCreate([
        {
            code: 'cron',
            service_code: 'system',
            description: 'Déclencheur temporel',
            payload_schema: { type: 'object', properties: { minute: { type: 'number' } } },
            result_schema: {}
        }
    ]);

    await models.ReactionCatalog.bulkCreate([
        {
            code: 'notify.sendNotification',
            service_code: 'system',
            description: 'Envoyer une notification',
            payload_schema: { type: 'object', properties: { topic: { type: 'string' }, message: { type: 'string' } } },
            result_schema: {}
        }
    ]);
}

describe('complete user workflow', () => {
    let authCookie = '';
    let newAreaId = '';
    const userEmail = `${Date.now()}@test.com`;
    const userPassword = 'password123';

    beforeAll(async () => {
        await models.sequelize.sync({ force: true });
        await seedDatabaseForTest();
    });

    afterAll(async () => {
        await models.sequelize.close();
    });

    it('register user', async () => {
        const res = await request(app).post('/api/auth/register').send({ name: 'Utilisateur E2E', email: userEmail, password: userPassword });
        expect(res.status).toBe(201);
        expect(res.body.message).toContain('User registered successfully');
    });

    it('should manually confirm email for test', async () => {
        const user = await models.User.findOne({ where: { email: userEmail } });
        expect(user).toBeDefined();
        user.is_email_confirmed = true;
        await user.save();
        const updatedUser = await models.User.findByPk(user.id);
        expect(updatedUser?.is_email_confirmed).toBe(true);
    });

    it('should login user and retrieve session cookie', async () => {
        const res = await request(app).post('/api/auth/login').send({ email: userEmail, password: userPassword });
        expect(res.status).toBe(200);
        expect(res.body.message).toBe('Login successful.');
        authCookie = res.headers['set-cookie'][0];
        expect(authCookie).toBeDefined();
        expect(authCookie).toContain('authcookie');
    });

    it('should create a new Area while authenticated', async () => {
        const res = await request(app).post('/api/areas').set('Cookie', [authCookie]).send({ name: 'Mon Area E2E', description: 'Test de workflow' });
        expect(res.status).toBe(201);
        expect(res.body.name).toBe('Mon Area E2E');
        expect(res.body.user_id).toBeDefined();
        newAreaId = res.body.id;
    });

    it('should add an Action to the Area', async () => {
        const res = await request(app)
            .post(`/api/areas/${newAreaId}/actions`)
            .set('Cookie', [authCookie])
            .send({ action_code: 'cron', payload: { minute: 10 } });
        expect(res.status).toBe(201);
        expect(res.body.action_code).toBe('cron');
        expect(res.body.area_id).toBe(newAreaId);
    });

    it('should add a Reaction to the Area', async () => {
        const res = await request(app)
            .post(`/api/areas/${newAreaId}/reactions`)
            .set('Cookie', [authCookie])
            .send({ reaction_code: 'notify.sendNotification', payload: { topic: 'test', message: 'hello' } });
        expect(res.status).toBe(201);
        expect(res.body.reaction_code).toBe('notify.sendNotification');
        expect(res.body.area_id).toBe(newAreaId);
    });

    it('should retrieve the Area with its Actions and Reactions', async () => {
        const res = await request(app).get(`/api/areas/${newAreaId}`).set('Cookie', [authCookie]);
        expect(res.status).toBe(200);
        expect(res.body.area.id).toBe(newAreaId);
        expect(res.body.actions).toHaveLength(1);
        expect(res.body.actions[0].action_code).toBe('cron');
        expect(res.body.reactions).toHaveLength(1);
        expect(res.body.reactions[0].reaction_code).toBe('notify.sendNotification');
    });

    it('should delete the Area', async () => {
        (axios.delete as vi.Mock).mockResolvedValue({ data: {} });
        const res = await request(app).delete(`/api/areas/${newAreaId}`).set('Cookie', [authCookie]);
        expect(res.status).toBe(200);
        expect(res.body.message).toBe('Area deleted successfully');
    });

    it('should verify that the Area has been deleted (404)', async () => {
        const res = await request(app).get(`/api/areas/${newAreaId}`).set('Cookie', [authCookie]);
        expect(res.status).toBe(404);
    });

    it('should logout user', async () => {
        const res = await request(app).post('/api/auth/logout').set('Cookie', [authCookie]);
        expect(res.status).toBe(200);
        expect(res.headers['set-cookie'][0]).toContain('Max-Age=0');
    });
});
