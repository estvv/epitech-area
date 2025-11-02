import request from 'supertest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import app from '@/app.js';
import { AuthRequest } from '@/types/authentification.js';
import * as schemaUtils from '@/utils/schemas.js';
import deleteGitHubWebhook from '@/utils/githubUtils/githubWebhookDelete.js';

function createModelMock(methods: string[]) {
    const mock: Record<string, vi.Mock> = {
        initModel: vi.fn()
    };
    methods.forEach(method => {
        mock[method] = vi.fn();
    });
    mock.initModel.mockReturnValue(mock);
    return { default: mock };
}

vi.mock('@/middlewares/authMiddleware.js', async importOriginal => {
    const actual = (await importOriginal()) as any;
    return {
        ...actual,
        authenticateToken: vi.fn((req: AuthRequest, res: Response, next: () => void) => {
            req.user = { user_id: 1, email: 'test@example.com', role: 'user' };
            next();
        }),
        authenticateAdminToken: vi.fn((req: AuthRequest, res: Response, next: () => void) => {
            req.user = { user_id: 99, email: 'admin@example.com', role: 'admin' };
            next();
        })
    };
});

vi.mock('@/utils/schemas.js', () => ({
    validatePayload: vi.fn(() => ({ ok: true })),
    getActionSchema: vi.fn(() => Promise.resolve({ type: 'object' })),
    getReactionSchema: vi.fn(() => Promise.resolve({ type: 'object' }))
}));

vi.mock('@/utils/githubUtils/githubWebhookDelete.js', () => ({
    default: vi.fn(() => Promise.resolve())
}));

vi.mock('@/models/user.js', () => createModelMock(['findOne', 'findByPk', 'create', 'hasMany', 'getKey']));
vi.mock('@/models/service.js', () => createModelMock(['hasMany']));
vi.mock('@/models/key.js', () => createModelMock(['belongsTo']));
vi.mock('@/models/area.js', () => createModelMock(['findOne', 'findAll', 'create', 'update', 'destroy', 'findByPk', 'belongsTo', 'hasMany']));
vi.mock('@/models/action.js', () => createModelMock(['findOne', 'findAll', 'create', 'update', 'destroy', 'findByPk', 'belongsTo']));
vi.mock('@/models/reaction.js', () => createModelMock(['findOne', 'findAll', 'create', 'update', 'destroy', 'findByPk', 'belongsTo']));
vi.mock('@/models/actionCatalog.js', () => createModelMock(['findAll', 'hasMany', 'belongsTo']));
vi.mock('@/models/reactionCatalog.js', () => createModelMock(['findAll', 'hasMany', 'belongsTo']));

import Area from '@/models/area.js';
import Action from '@/models/action.js';
import Reaction from '@/models/reaction.js';

describe('Area Endpoints (/api/areas)', () => {
    beforeEach(() => {
        vi.restoreAllMocks();
    });

    const mockArea = {
        id: 1,
        user_id: 1,
        name: 'Test Area',
        description: 'Description de test',
        is_enabled: true,
        update: vi.fn(),
        destroy: vi.fn()
    };

    const mockAreaJSON = {
        id: 1,
        user_id: 1,
        name: 'Test Area',
        description: 'Description de test',
        is_enabled: true
    };

    const mockAction = {
        id: 1,
        area_id: 1,
        action_code: 'cron',
        payload: { minute: 10 },
        destroy: vi.fn()
    };

    const mockActionJSON = {
        id: 1,
        area_id: 1,
        action_code: 'cron',
        payload: { minute: 10 }
    };

    const mockReaction = {
        id: 1,
        area_id: 1,
        reaction_code: 'notify.sendNotification',
        payload: { topic: 'test', message: 'hello' },
        destroy: vi.fn()
    };

    const mockReactionJSON = {
        id: 1,
        area_id: 1,
        reaction_code: 'notify.sendNotification',
        payload: { topic: 'test', message: 'hello' }
    };

    describe('GET /api/areas', () => {
        it('should return all areas for the user', async () => {
            (Area.findAll as vi.Mock).mockResolvedValue([mockArea]);
            const res = await request(app).get('/api/areas');
            expect(res.status).toBe(200);
            expect(res.body).toEqual([mockAreaJSON]);
            expect(Area.findAll).toHaveBeenCalledWith({ where: { user_id: 1 } });
        });

        it('should return an empty array if there are no areas', async () => {
            (Area.findAll as vi.Mock).mockResolvedValue([]);
            const res = await request(app).get('/api/areas');
            expect(res.status).toBe(200);
            expect(res.body).toEqual([]);
        });
    });

    describe('POST /api/areas', () => {
        it('should create a new area', async () => {
            (Area.create as vi.Mock).mockResolvedValue(mockArea);
            const res = await request(app).post('/api/areas').send({ name: 'Test Area', description: 'Description de test' });
            expect(res.status).toBe(201);
            expect(res.body).toEqual(mockAreaJSON);
            expect(Area.create).toHaveBeenCalledWith({
                user_id: 1,
                name: 'Test Area',
                description: 'Description de test',
                is_enabled: true
            });
        });

        it('should return 400 if name is missing', async () => {
            const res = await request(app).post('/api/areas').send({ description: 'Sans nom' });
            expect(res.status).toBe(400);
            expect(res.body).toEqual({ error: 'name is required' });
        });
    });

    describe('GET /api/areas/:id', () => {
        it('should return an area and its actions/reactions', async () => {
            (Area.findOne as vi.Mock).mockResolvedValue(mockArea);
            (Action.findAll as vi.Mock).mockResolvedValue([mockAction]);
            (Reaction.findAll as vi.Mock).mockResolvedValue([mockReaction]);
            const res = await request(app).get('/api/areas/1');
            expect(res.status).toBe(200);
            expect(res.body).toEqual({ area: mockAreaJSON, actions: [mockActionJSON], reactions: [mockReactionJSON] });
            expect(Area.findOne).toHaveBeenCalledWith({ where: { id: '1', user_id: 1 } });
        });

        it('should return 404 if the area is not found', async () => {
            (Area.findOne as vi.Mock).mockResolvedValue(null);
            const res = await request(app).get('/api/areas/999');
            expect(res.status).toBe(404);
            expect(res.body).toEqual({ error: 'Area not found' });
        });
    });

    describe('PUT /api/areas/:id', () => {
        it('should update an area', async () => {
            (Area.findOne as vi.Mock).mockResolvedValue(mockArea);
            (mockArea.update as vi.Mock).mockResolvedValue({ ...mockArea, name: 'updatename' });
            const res = await request(app).put('/api/areas/1').send({ name: 'updatename', description: 'Desc Update', is_enabled: false });
            expect(res.status).toBe(200);
            expect(Area.findOne).toHaveBeenCalledWith({ where: { id: '1', user_id: 1 } });
            expect(mockArea.update).toHaveBeenCalledWith({ name: 'updatename', description: 'Desc Update', is_enabled: false });
        });
    });

    describe('DELETE /api/areas/:id', () => {
        it('should delete an area and its associated webhooks', async () => {
            const mockActionWithWebhook = { ...mockAction, webhook_id: 123 };
            (Area.findOne as vi.Mock).mockResolvedValue(mockArea);
            (Action.findAll as vi.Mock).mockResolvedValue([mockActionWithWebhook]);
            (mockArea.destroy as vi.Mock).mockResolvedValue(true);
            (deleteGitHubWebhook as vi.Mock).mockResolvedValue(true);
            const res = await request(app).delete('/api/areas/1');
            expect(res.status).toBe(200);
            expect(res.body.message).toBe('Area deleted successfully');
            expect(deleteGitHubWebhook).toHaveBeenCalled();
            expect(mockArea.destroy).toHaveBeenCalled();
        });
    });

    describe('POST /api/areas/:id/actions', () => {
        it('should create a new action for an area', async () => {
            (Area.findOne as vi.Mock).mockResolvedValue(mockArea);
            (Action.create as vi.Mock).mockResolvedValue(mockAction);
            (schemaUtils.validatePayload as vi.Mock).mockReturnValue({ ok: true });
            const res = await request(app)
                .post('/api/areas/1/actions')
                .send({ action_code: 'cron', payload: { minute: 10 } });
            expect(res.status).toBe(201);
            expect(res.body).toEqual(mockActionJSON);
            expect(Action.create).toHaveBeenCalledWith({
                area_id: '1',
                action_code: 'cron',
                payload: { minute: 10 }
            });
        });
    });

    describe('DELETE /api/areas/:id/actions/:action_id', () => {
        it('should delete an action', async () => {
            (Area.findOne as vi.Mock).mockResolvedValue(mockArea);
            (Action.findOne as vi.Mock).mockResolvedValue(mockAction);
            (mockAction.destroy as vi.Mock).mockResolvedValue(true);
            const res = await request(app).delete('/api/areas/1/actions/1');
            expect(res.status).toBe(200);
            expect(res.body.message).toBe('Area deleted successfully');
            expect(Action.findOne).toHaveBeenCalledWith({ where: { id: '1', area_id: '1' } });
            expect(mockAction.destroy).toHaveBeenCalled();
        });
    });

    describe('POST /api/areas/:id/reactions', () => {
        it('devrait créer une nouvelle reaction pour une area', async () => {
            (Area.findOne as vi.Mock).mockResolvedValue(mockArea);
            (Reaction.create as vi.Mock).mockResolvedValue(mockReaction);
            (schemaUtils.validatePayload as vi.Mock).mockReturnValue({ ok: true });
            const res = await request(app)
                .post('/api/areas/1/reactions')
                .send({ reaction_code: 'notify.sendNotification', payload: { topic: 'test', message: 'hello' } });
            expect(res.status).toBe(201);
            expect(res.body).toEqual(mockReactionJSON);
            expect(Reaction.create).toHaveBeenCalled();
        });
    });

    describe('DELETE /api/areas/:id/reactions/:reaction_id', () => {
        it('should delete a reaction', async () => {
            (Area.findOne as vi.Mock).mockResolvedValue(mockArea);
            (Reaction.findOne as vi.Mock).mockResolvedValue(mockReaction);
            (mockReaction.destroy as vi.Mock).mockResolvedValue(true);
            const res = await request(app).delete('/api/areas/1/reactions/1');
            expect(res.status).toBe(200);
            expect(res.body.message).toBe('Reaction deleted successfully');
            expect(Reaction.findOne).toHaveBeenCalledWith({ where: { id: '1', area_id: '1' } });
            expect(mockReaction.destroy).toHaveBeenCalled();
        });
    });
});
