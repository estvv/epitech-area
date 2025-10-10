// app/admin/users/page.tsx
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { UserApi, type User, type CreateUserRequest, type UpdateUserRequest, type CurrentUser } from '@/lib/api/user';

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
      } catch (e: any) {
        setAuthError(typeof e?.message === 'string' ? e.message : 'Authentication required');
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
    } catch (e: any) {
      setListError(e?.message || 'Failed to load users');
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
    } catch (e: any) {
      setForm((f) => ({
        ...f,
        loading: false,
        error: typeof e?.message === 'string' ? e.message : 'Submit failed',
      }));
    }
  };

  const onDelete = async (u: User) => {
    if (!confirm(`Delete user ${u.email}?`)) return;
    try {
      await UserApi.remove(u.id);
      await refresh();
    } catch (e: any) {
      alert(e?.message || 'Delete failed');
    }
  };

  const roles = useMemo(() => ['user', 'admin'], []);

  if (authLoading) {
    return <div className="p-6">Loading...</div>;
  }

  if (!canAccess) {
    return (
      <div className="p-6 space-y-2">
        <h1 className="text-xl font-semibold">Users</h1>
        <div className="text-red-600">Access denied: admin role required.</div>
        {authError && <div className="text-gray-600">{authError}</div>}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Users</h1>
        <button className="px-3 py-2 rounded bg-blue-600 text-white hover:bg-blue-700" onClick={onCreate}>
          New
        </button>
      </header>

      <section className="bg-white border rounded">
        {loadingList ? (
          <div className="p-4">Loading users...</div>
        ) : listError ? (
          <div className="p-4 text-red-600">{listError}</div>
        ) : users.length === 0 ? (
          <div className="p-4">No users found.</div>
        ) : (
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-2">ID</th>
                <th className="text-left p-2">Name</th>
                <th className="text-left p-2">Email</th>
                <th className="text-left p-2">Role</th>
                <th className="text-right p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t">
                  <td className="p-2">{u.id}</td>
                  <td className="p-2">{u.name}</td>
                  <td className="p-2">{u.email}</td>
                  <td className="p-2">{u.role}</td>
                  <td className="p-2 text-right space-x-2">
                    <button className="px-2 py-1 rounded bg-gray-100 hover:bg-gray-200" onClick={() => onEdit(u)}>
                      Edit
                    </button>
                    <button className="px-2 py-1 rounded bg-red-600 text-white hover:bg-red-700" onClick={() => onDelete(u)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {form.mode !== 'idle' && (
        <section className="bg-white border rounded p-4">
          <h2 className="font-medium mb-4">{form.mode === 'create' ? 'Create user' : 'Edit user'}</h2>
          {form.error && <div className="mb-3 text-red-600">{form.error}</div>}
          <form className="space-y-3" onSubmit={submit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="flex flex-col">
                <span className="text-sm text-gray-600 mb-1">Name</span>
                <input className="border rounded px-2 py-1" value={form.values.name} onChange={(e) => setForm((f) => ({ ...f, values: { ...f.values, name: e.target.value } }))} required/>
              </label>
              <label className="flex flex-col">
                <span className="text-sm text-gray-600 mb-1">Email</span>
                <input type="email" className="border rounded px-2 py-1" value={form.values.email} onChange={(e) => setForm((f) => ({ ...f, values: { ...f.values, email: e.target.value } }))} required/>
              </label>
              <label className="flex flex-col">
                <span className="text-sm text-gray-600 mb-1">Role</span>
                <select className="border rounded px-2 py-1" value={form.values.role} onChange={(e) => setForm((f) => ({ ...f, values: { ...f.values, role: e.target.value } }))} required>
                  {roles.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col">
                <span className="text-sm text-gray-600 mb-1">{form.mode === 'edit' ? 'Password (leave blank to keep)' : 'Password'}</span>
                <input type="password" className="border rounded px-2 py-1" value={form.values.password || ''} onChange={(e) => setForm((f) => ({ ...f, values: { ...f.values, password: e.target.value } }))} placeholder={form.mode === 'edit' ? '••••••••' : ''}/>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button type="submit" className="px-3 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50" disabled={form.loading}>
                {form.loading ? 'Saving...' : form.mode === 'create' ? 'Create' : 'Save'}
              </button>
              <button type="button" className="px-3 py-2 rounded bg-gray-100 hover:bg-gray-200" onClick={onCancel} disabled={form.loading}>
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
