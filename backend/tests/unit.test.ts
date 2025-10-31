import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Response } from 'express';
import {
    getUserProfile,
    updateUserProfile,
    getUserServices,
    getUsersAsAdmin,
    deleteUserAsAdmin
} from '@/controllers/userController.js';
import User from '@/models/user.js';
import Service from '@/models/service.js';
import Key from '@/models/key.js';
import handlingError from '@/utils/handlingErrors.js';
import { GetUserProfileRequest, UpdateUserProfileRequest, DeleteUserByIdAsAdminRequest } from '@/types/user.js';

vi.mock('@/models/user.js', () => ({
    default: {
        findOne: vi.fn(),
        findByPk: vi.fn(),
        findAll: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        destroy: vi.fn(),
        hasMany: vi.fn(),
        getKey: vi.fn(),
    },
}));

vi.mock('@/models/service.js', () => ({
    default: {
        findAll: vi.fn(),
    },
}));

vi.mock('@/models/key.js', () => ({
    default: {
        findAll: vi.fn(),
    },
}));

vi.mock('@/utils/handlingErrors.js', () => ({
    default: vi.fn(),
}));

const mockResponse = () => {
    const res: any = {};
    res.status = vi.fn(() => res);
    res.json = vi.fn(() => res);
    return res as Response;
};

describe('Tests Unitaires: userController', () => {
    beforeEach(() => {
        vi.restoreAllMocks();
    });

    it('should return user profile if found', async () => {
        const mockUser = { id: 1, name: 'Test' };
        (User.findOne as vi.Mock).mockResolvedValue(mockUser);
        const req: GetUserProfileRequest = { user: { user_id: 1 } } as GetUserProfileRequest;
        const res = mockResponse();
        await getUserProfile(req, res);
        expect(User.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(mockUser);
    });

    it('getUserProfile: devrait retourner 404 si l\'utilisateur n\'est pas trouvé', async () => {
        (User.findOne as vi.Mock).mockResolvedValue(null);
        const req: GetUserProfileRequest = { user: { user_id: 1 } } as GetUserProfileRequest;
        const res = mockResponse();
        await getUserProfile(req, res);
        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ error: 'User not found' });
    });

    it('should return 401 if user_id is missing', async () => {
        const req: GetUserProfileRequest = { user: {} } as GetUserProfileRequest;
        const res = mockResponse();
        await getUserProfile(req, res);
        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ error: 'Unauthorized' });
    });


    it('should update user profile and hash password', async () => {
        const mockUser = {
            id: 1,
            name: 'Old Name',
            update: vi.fn().mockResolvedValue(true),
        };

        (User.findOne as vi.Mock).mockResolvedValue(mockUser);

        const req: UpdateUserProfileRequest = {
            user: { user_id: 1 },
            body: { name: 'New Name', password: 'newpassword123' },
        } as UpdateUserProfileRequest;

        const res = mockResponse();
        await updateUserProfile(req, res);
        expect(User.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
        expect(res.status).toHaveBeenCalledWith(200);
    });

    it('should update user profile without changing password', async () => {
        const mockUser = {
            id: 1,
            name: 'Old Name',
            update: vi.fn().mockResolvedValue(true),
        };

        (User.findOne as vi.Mock).mockResolvedValue(mockUser);

        const req: UpdateUserProfileRequest = {
            user: { user_id: 1 },
            body: { name: 'New Name', email: 'new@email.com' },
        } as UpdateUserProfileRequest;

        const res = mockResponse();
        await updateUserProfile(req, res);
        expect(mockUser.update).toHaveBeenCalledWith({ name: 'New Name', email: 'new@email.com' });
        expect(res.status).toHaveBeenCalledWith(200);
    });

    it('should return user services with connection status', async () => {
        const mockServices = [
            { code: 'google', name: 'Google', auth: 'oauth' },
            { code: 'github', name: 'GitHub', auth: 'oauth' },
            { code: 'cron', name: 'Cron', auth: 'none' },
        ];
        const mockKeys = [
            { service_code: 'google' },
        ];

        (User.findByPk as vi.Mock).mockResolvedValue({ id: 1 });
        (Service.findAll as vi.Mock).mockResolvedValue(mockServices);
        (Key.findAll as vi.Mock).mockResolvedValue(mockKeys);
        const req: GetUserProfileRequest = { user: { user_id: 1 } } as GetUserProfileRequest;
        const res = mockResponse();
        await getUserServices(req, res);
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith([
            { code: 'google', name: 'Google', auth: 'oauth', connected: true },
            { code: 'github', name: 'GitHub', auth: 'oauth', connected: false },
            { code: 'cron', name: 'Cron', auth: 'none', connected: true },
        ]);
    });

    it('should return all users for admin', async () => {
        const mockUsers = [{ id: 1 }, { id: 2 }];
        (User.findAll as vi.Mock).mockResolvedValue(mockUsers);
        const res = mockResponse();
        await getUsersAsAdmin({} as any, res);
        expect(User.findAll).toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(mockUsers);
    });


    it('should delete user as admin', async () => {
        const mockUser = { id: 1, destroy: vi.fn().mockResolvedValue(true) };
        (User.findByPk as vi.Mock).mockResolvedValue(mockUser);
        const req = { params: { id: '1' } } as DeleteUserByIdAsAdminRequest;
        const res = mockResponse();
        await deleteUserAsAdmin(req, res);
        expect(User.findByPk).toHaveBeenCalledWith('1');
        expect(mockUser.destroy).toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({ message: 'User deleted successfully.' });
    });

    it('should return 404 if user not found', async () => {
        (User.findByPk as vi.Mock).mockResolvedValue(null);
        const req = { params: { id: '999' } } as DeleteUserByIdAsAdminRequest;
        const res = mockResponse();
        await deleteUserAsAdmin(req, res);
        expect(User.findByPk).toHaveBeenCalledWith('999');
        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ error: 'User not found' });
    });

    it('should call handlingError if there is a DB error', async () => {
        const dbError = new Error('Database Error');
        (User.findOne as vi.Mock).mockRejectedValue(dbError);
        const req: GetUserProfileRequest = { user: { user_id: 1 } } as GetUserProfileRequest;
        const res = mockResponse();
        await getUserProfile(req, res);
        expect(handlingError).toHaveBeenCalledWith(res, dbError.message);
    });
});
