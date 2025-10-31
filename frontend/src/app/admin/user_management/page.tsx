// app/admin/users/page.tsx
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { UserApi, type User, type CreateUserRequest, type UpdateUserRequest, type CurrentUser } from '@/lib/api/user';
import AdminLayout from '@/components/AdminLayout';

type FormState = {
  mode: 'create' | 'edit' | 'idle';
  loading: boolean;
  error?: string;
  values: {
    id?: number;
    name: string;
    email: string;
    role: string;
    password?: string;
  };
};

const emptyValues = { name: '', email: '', role: 'user', password: '' };

export default function AdminUsersPage() {
  // auth gate
  const [me, setMe] = useState<CurrentUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | undefined>(undefined);

  // list
  const [users, setUsers] = useState<User[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | undefined>(undefined);

  // form
  const [form, setForm] = useState<FormState>({
    mode: 'idle',
    loading: false,
    values: emptyValues,
  });

  useEffect(() => {
    (async () => {
      setAuthLoading(true);
      setAuthError(undefined);
      try {
        const current = await UserApi.getCurrentUser();
        setMe(current);
      } catch (e: unknown) {
        setAuthError(typeof (e as Error)?.message === 'string' ? (e as Error).message : 'Authentication required');
        setMe(null);
      } finally {
        setAuthLoading(false);
      }
    })();
  }, []);

  const canAccess = me?.role === 'admin';

  const refresh = async () => {
    if (!canAccess) return;
    setLoadingList(true);
    setListError(undefined);
    try {
      const data = await UserApi.list();
      setUsers(data);
    } catch (e: unknown) {
      setListError((e as Error)?.message || 'Failed to load users');
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    if (canAccess) refresh();
  }, [canAccess]);

  const onCreate = () => {
    setForm({ mode: 'create', loading: false, values: emptyValues });
  };

  const onEdit = (u: User) => {
    setForm({
      mode: 'edit',
      loading: false,
      values: { id: u.id, name: u.name, email: u.email, role: u.role, password: '' },
    });
  };

  const onCancel = () => {
    setForm({ mode: 'idle', loading: false, values: emptyValues });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForm((f) => ({ ...f, loading: true, error: undefined }));
    try {
      if (form.mode === 'create') {
        const body: CreateUserRequest = {
          name: form.values.name.trim(),
          email: form.values.email.trim(),
          role: form.values.role,
          password: form.values.password?.trim() || undefined,
        };
        await UserApi.create(body);
      } else if (form.mode === 'edit' && form.values.id) {
        const body: UpdateUserRequest = {
          name: form.values.name.trim(),
          email: form.values.email.trim(),
          role: form.values.role,
          ...(form.values.password ? { password: form.values.password } : {}),
        };
        await UserApi.update(form.values.id, body);
      }
      await refresh();
      onCancel();
    } catch (e: unknown) {
      setForm((f) => ({
        ...f,
        loading: false,
        error: typeof (e as Error)?.message === 'string' ? (e as Error).message : 'Submit failed',
      }));
    }
  };

  const onDelete = async (u: User) => {
    if (!confirm(`Delete user ${u.email}?`)) return;
    try {
      await UserApi.remove(u.id);
      await refresh();
    } catch (e: unknown) {
      alert((e as Error)?.message || 'Delete failed');
    }
  };

  const roles = useMemo(() => ['user', 'admin'], []);

  if (authLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-600">Loading...</div>
        </div>
      </AdminLayout>
    );
  }

  if (!canAccess) {
    return (
      <AdminLayout>
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-xl font-semibold text-red-600 mb-2">Access Denied</h2>
          <p className="text-gray-600">You need admin privileges to access this page.</p>
          {authError && <p className="text-gray-500 mt-2">{authError}</p>}
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Users Management</h2>
              <p className="text-gray-600 mt-1">Manage all users on the platform.</p>
            </div>
            <button
              className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 font-medium"
              onClick={onCreate}
            >
              + New User
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Users</p>
                <p className="text-3xl font-bold text-gray-900">{users.length}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m.-758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Admin Users</p>
                <p className="text-3xl font-bold text-gray-900">
                  {users.filter((u) => u.role === 'admin').length}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Regular Users</p>
                <p className="text-3xl font-bold text-gray-900">
                  {users.filter((u) => u.role === 'user').length}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-green-50 text-green-600 flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          {loadingList ? (
            <div className="p-8 text-center text-gray-600">Loading users...</div>
          ) : listError ? (
            <div className="p-8 text-center text-red-600">{listError}</div>
          ) : users.length === 0 ? (
            <div className="p-8 text-center text-gray-600">No users found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {u.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {u.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {u.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            u.role === 'admin'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                        <button
                          className="text-blue-600 hover:text-blue-900"
                          onClick={() => onEdit(u)}
                        >
                          Edit
                        </button>
                        <button
                          className="text-red-600 hover:text-red-900"
                          onClick={() => onDelete(u)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Form Modal */}
        {form.mode !== 'idle' && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {form.mode === 'create' ? 'Create New User' : 'Edit User'}
            </h3>
            {form.error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
                {form.error}
              </div>
            )}
            <form className="space-y-4" onSubmit={submit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex flex-col">
                  <span className="text-sm font-medium text-gray-700 mb-1">Name *</span>
                  <input
                    className="border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={form.values.name}
                    onChange={(e) => setForm((f) => ({ ...f, values: { ...f.values, name: e.target.value } }))}
                    required
                  />
                </label>
                <label className="flex flex-col">
                  <span className="text-sm font-medium text-gray-700 mb-1">Email *</span>
                  <input
                    type="email"
                    className="border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={form.values.email}
                    onChange={(e) => setForm((f) => ({ ...f, values: { ...f.values, email: e.target.value } }))}
                    required
                  />
                </label>
                <label className="flex flex-col">
                  <span className="text-sm font-medium text-gray-700 mb-1">Role *</span>
                  <select
                    className="border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={form.values.role}
                    onChange={(e) => setForm((f) => ({ ...f, values: { ...f.values, role: e.target.value } }))}
                    required
                  >
                    {roles.map((r) => (
                      <option key={r} value={r}>
                        {r.charAt(0).toUpperCase() + r.slice(1)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col">
                  <span className="text-sm font-medium text-gray-700 mb-1">
                    {form.mode === 'edit' ? 'Password (leave blank to keep)' : 'Password'}
                  </span>
                  <input
                    type="password"
                    className="border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={form.values.password || ''}
                    onChange={(e) => setForm((f) => ({ ...f, values: { ...f.values, password: e.target.value } }))}
                    placeholder={form.mode === 'edit' ? '••••••••' : ''}
                  />
                </label>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  disabled={form.loading}
                >
                  {form.loading ? 'Saving...' : form.mode === 'create' ? 'Create User' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  className="px-4 py-2 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium"
                  onClick={onCancel}
                  disabled={form.loading}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
