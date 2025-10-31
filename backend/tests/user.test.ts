import request from 'supertest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import bcrypt from 'bcrypt';
import app from '@/app.js';
import User from '@/models/user.js';
import { AuthRequest } from '@/types/authRequest.js';

vi.mock('@/client.js', () => ({
    connectRedis: vi.fn().mockResolvedValue(true),
    redisClient: {
        on: vi.fn()
    }
}));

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

vi.mock('@/models/user.js', () => {
    const mock = {
        initModel: vi.fn(),
        findOne: vi.fn(),
        create: vi.fn(),
        hasMany: vi.fn()
    };
    mock.initModel.mockReturnValue(mock);
    return { default: mock };
});

vi.mock('@/models/user.js', () => {
    const mock = {
        initModel: vi.fn(),
        findOne: vi.fn(),
        create: vi.fn(),
        hasMany: vi.fn()
    };
    mock.initModel.mockReturnValue(mock);
    return { default: mock };
});

vi.mock('@/models/service.js', () => {
    const mock = {
        initModel: vi.fn(),
        hasMany: vi.fn()
    };
    mock.initModel.mockReturnValue(mock);
    return { default: mock };
});

vi.mock('@/models/key.js', () => {
    const mock = {
        initModel: vi.fn(),
        belongsTo: vi.fn()
    };
    mock.initModel.mockReturnValue(mock);
    return { default: mock };
});

vi.mock('@/models/area.js', () => {
    const mock = {
        initModel: vi.fn(),
        hasMany: vi.fn(),
        belongsTo: vi.fn()
    };
    mock.initModel.mockReturnValue(mock);
    return { default: mock };
});

vi.mock('@/models/action.js', () => {
    const mock = {
        initModel: vi.fn(),
        belongsTo: vi.fn()
    };
    mock.initModel.mockReturnValue(mock);
    return { default: mock };
});

vi.mock('@/models/actionCatalog.js', () => {
    const mock = {
        initModel: vi.fn(),
        hasMany: vi.fn(),
        belongsTo: vi.fn()
    };
    mock.initModel.mockReturnValue(mock);
    return { default: mock };
});

vi.mock('@/models/reaction.js', () => {
    const mock = {
        initModel: vi.fn(),
        belongsTo: vi.fn()
    };
    mock.initModel.mockReturnValue(mock);
    return { default: mock };
});

vi.mock('@/models/reactionCatalog.js', () => {
    const mock = {
        initModel: vi.fn(),
        hasMany: vi.fn(),
        belongsTo: vi.fn()
    };
    mock.initModel.mockReturnValue(mock);
    return { default: mock };
});

vi.mock('bcrypt', () => ({
    default: {
        hash: vi.fn().mockResolvedValue('hashed_password'),
        compare: vi.fn()
    }
}));

describe('User Endpoints (/api/users)', () => {
    beforeEach(() => {
        vi.restoreAllMocks();
    });

    describe('GET /api/users/me', () => {
        it('auth user', async () => {
            const mockUser = { id: 1, name: 'Test User', email: 'test@example.com' };

            (User.findOne as vi.Mock).mockResolvedValue(mockUser);

            const res = await request(app).get('/api/users/me');

            expect(res.status).toBe(200);
            expect(res.body).toEqual(mockUser);
            expect(User.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
        });

        it('unknown user', async () => {
            (User.findOne as vi.Mock).mockResolvedValue(null);

            const res = await request(app).get('/api/users/me');

            expect(res.status).toBe(404);
            expect(res.body).toEqual({ error: 'User not found' });
        });
    });

    describe('PUT /api/users/me', () => {
        it('update user', async () => {
            const mockUser = {
                id: 1,
                name: 'Old Name',
                email: 'old@example.com',
                update: vi.fn().mockResolvedValue(true)
            };
            (User.findOne as vi.Mock).mockResolvedValue(mockUser);

            const res = await request(app).put('/api/users/me').send({ name: 'New Name', email: 'new@example.com' });

            expect(res.status).toBe(200);
            expect(mockUser.update).toHaveBeenCalledWith({ name: 'New Name', email: 'new@example.com' });
        });

        it('update user with new password', async () => {
            const mockUser = {
                id: 1,
                name: 'Old Name',
                update: vi.fn().mockResolvedValue(true)
            };
            (User.findOne as vi.Mock).mockResolvedValue(mockUser);
            (bcrypt.hash as vi.Mock).mockResolvedValue('nouveau_hash');

            const res = await request(app).put('/api/users/me').send({ name: 'New Name', password: 'newpassword123' });

            expect(res.status).toBe(200);
            expect(bcrypt.hash).toHaveBeenCalledWith('newpassword123', 10);
            expect(mockUser.update).toHaveBeenCalledWith({ name: 'New Name', email: undefined, password: 'nouveau_hash' });
        });
    });
});
