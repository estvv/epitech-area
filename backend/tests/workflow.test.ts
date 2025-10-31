import { describe, it, expect, vi, beforeEach } from 'vitest';
import Area from '@/models/area.ts';
import User from '@/models/user.ts';
import { AuthRequest } from '@/types/authRequest.js';
import app from '@/app.js';
import request from 'supertest';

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
        findOne: vi.fn(),
        findAll: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        destroy: vi.fn(),
        belongsTo: vi.fn(),
        hasMany: vi.fn()
    };
    mock.initModel.mockReturnValue(mock);
    return { default: mock };
});

vi.mock('@/models/action.js', () => {
    const mock = {
        initModel: vi.fn(),
        findAll: vi.fn(),
        findOne: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        destroy: vi.fn(),
        belongsTo: vi.fn()
    };
    mock.initModel.mockReturnValue(mock);
    return { default: mock };
});

vi.mock('@/models/reaction.js', () => {
    const mock = {
        initModel: vi.fn(),
        findAll: vi.fn(),
        findOne: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        destroy: vi.fn(),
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

describe('Area Endpoints (/api/areas)', () => {
    const mockUser = { id: 1, name: 'Test User', email: 'test@example.com' };

    beforeEach(() => {
        vi.restoreAllMocks();
        (User.findOne as vi.Mock).mockResolvedValue(mockUser);
    });

    describe('GET /api/areas', () => {
        it('Get all areas (no areas set)', async () => {
            (Area.findOne as vi.Mock).mockResolvedValue(null);

            const res = await request(app).get('/api/areas').set('Authorization', 'Bearer mockToken');

            expect(res.status).toBe(200);
            expect(res.body).toEqual('');
        });
    });

    describe('GET /api/areas/:id', () => {
        it('Get area by id', async () => {
            const mockArea = {
                id: 1,
                user_id: 1,
                name: 'test',
                description: null,
                is_enabled: true
            };

            (Area.findOne as vi.Mock).mockResolvedValue(mockArea);

            const res = await request(app).get('/api/areas/1').set('Authorization', 'Bearer mockToken');
            expect(res.status).toBe(200);
            expect(res.body).toEqual({ area: mockArea });
            expect(Area.findOne).toHaveBeenCalledWith({ where: { id: '1', user_id: 1 } });
        });

        it('Get area by id (invalid id)', async () => {
            (Area.findOne as vi.Mock).mockResolvedValue(null);

            const res = await request(app).get('/api/areas/999').set('Authorization', 'Bearer mockToken');

            expect(res.status).toBe(404);
            expect(res.body).toEqual({ error: 'Area not found' });
            expect(Area.findOne).toHaveBeenCalledWith({ where: { id: '999', user_id: 1 } });
        });
    });

    // describe('GET /api/areas/:id/actions', () => {
    //     it('Get area actions', async() => {

    //     });
    // });
});
