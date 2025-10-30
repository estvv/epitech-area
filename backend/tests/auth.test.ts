import request from 'supertest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import bcrypt from 'bcrypt';
import app from '@/app.js';
import User from '@/models/user.js';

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

describe('Auth Endpoints (/api/auth)', () => {
    beforeEach(() => {
        vi.restoreAllMocks();
    });

    describe('POST /api/auth/register', () => {
        it('register user', async () => {
            (User.findOne as vi.Mock).mockResolvedValue(null);
            const mockNewUser = { id: 1, name: 'Test User', email: 'test@example.com' };
            (User.create as vi.Mock).mockResolvedValue(mockNewUser);

            const res = await request(app).post('/api/auth/register').send({
                name: 'Test User',
                email: 'test@example.com',
                password: 'password123'
            });

            expect(res.status).toBe(201);
            expect(res.body.message).toContain('User registered successfully');
            expect(res.body.user_id).toBe(1);
        });

        it('user exists', async () => {
            (User.findOne as vi.Mock).mockResolvedValue({ id: 1, email: 'test@example.com' });

            const res = await request(app).post('/api/auth/register').send({
                name: 'Test User',
                email: 'test@example.com',
                password: 'password123'
            });

            expect(res.status).toBe(409);
            expect(res.body).toEqual({ error: 'User already exists.' });
        });

        it('missing fields', async () => {
            const res = await request(app).post('/api/auth/register').send({
                email: 'test@example.com'
            });

            expect(res.status).toBe(400);
            expect(res.body).toEqual({ error: 'Name, email and password are required.' });
        });
    });

    describe('POST /api/auth/login', () => {
        it('login user', async () => {
            const mockUser = {
                id: 1,
                email: 'test@example.com',
                password: 'hashed_password',
                is_email_confirmed: true
            };
            (User.findOne as vi.Mock).mockResolvedValue(mockUser);
            (bcrypt.compare as vi.Mock).mockResolvedValue(true);

            const res = await request(app).post('/api/auth/login').send({
                email: 'test@example.com',
                password: 'password123'
            });

            expect(res.status).toBe(200);
            expect(res.body.message).toBe('Login successful.');
            expect(res.body.user_id).toBe(1);
            expect(res.headers['set-cookie']).toBeDefined();
        });

        it('invalid password', async () => {
            const mockUser = {
                id: 1,
                email: 'test@example.com',
                password: 'hashed_password',
                is_email_confirmed: true
            };
            (User.findOne as vi.Mock).mockResolvedValue(mockUser);
            (bcrypt.compare as vi.Mock).mockResolvedValue(false);

            const res = await request(app).post('/api/auth/login').send({
                email: 'test@example.com',
                password: 'wrong_password'
            });

            expect(res.status).toBe(401);
            expect(res.body).toEqual({ error: 'Invalid email or password.' });
        });

        it('not confirmed user', async () => {
            const mockUser = {
                id: 1,
                email: 'test@example.com',
                password: 'hashed_password',
                is_email_confirmed: false
            };
            (User.findOne as vi.Mock).mockResolvedValue(mockUser);

            const res = await request(app).post('/api/auth/login').send({
                email: 'test@example.com',
                password: 'password123'
            });

            expect(res.status).toBe(403);
            expect(res.body).toEqual({ error: 'Please confirm your email before logging in.' });
        });
    });
});
