'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AdminApi, type AdminAreaDetails } from '@/lib/api/admin';
import { UserApi, type CurrentUser } from '@/lib/api/user';
import AdminLayout from '@/components/AdminLayout';

export default function AdminAreaDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const areaId = parseInt(params.id as string);

  const [me, setMe] = useState<CurrentUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [areaDetails, setAreaDetails] = useState<AdminAreaDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    (async () => {
      setAuthLoading(true);
      try {
        const current = await UserApi.getCurrentUser();
        setMe(current);
        if (current.role === 'admin') {
          loadAreaDetails();
        }
      } catch (e) {
        setMe(null);
      } finally {
        setAuthLoading(false);
      }
    })();
  }, [areaId]);

  const loadAreaDetails = async () => {
    setLoading(true);
    setError(undefined);
    try {
      const data = await AdminApi.getAreaById(areaId);
      setAreaDetails(data);
    } catch (e: unknown) {
      setError((e as Error)?.message || 'Failed to load area details');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!areaDetails) return;
    if (!confirm(`Are you sure you want to delete area "${areaDetails.area.name}"?`)) return;

    try {
      await AdminApi.deleteArea(areaId);
      router.push('/admin/areas');
    } catch (e: unknown) {
      alert((e as Error)?.message || 'Failed to delete area');
    }
  };

  const handleToggleStatus = async () => {
    if (!areaDetails) return;

    try {
      await AdminApi.toggleAreaStatus(areaId, !areaDetails.area.is_enabled);
      await loadAreaDetails();
    } catch (e: unknown) {
      alert((e as Error)?.message || 'Failed to toggle area status');
    }
  };

  if (authLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-600">Loading...</div>
        </div>
      </AdminLayout>
    );
  }

  if (!me || me.role !== 'admin') {
    return (
      <AdminLayout>
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-xl font-semibold text-red-600 mb-2">Access Denied</h2>
          <p className="text-gray-600">You need admin privileges to access this page.</p>
        </div>
      </AdminLayout>
    );
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-600">Loading area details...</div>
        </div>
      </AdminLayout>
    );
  }

  if (error || !areaDetails) {
    return (
      <AdminLayout>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-red-800 mb-2">Error</h2>
          <p className="text-red-700">{error || 'Area not found'}</p>
          <button
            onClick={() => router.push('/admin/areas')}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Back to Areas
          </button>
        </div>
      </AdminLayout>
    );
  }

  const { area, actions, reactions } = areaDetails;

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header with Actions */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <h2 className="text-2xl font-bold text-gray-900">{area.name}</h2>
                <span
                  className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                    area.is_enabled
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {area.is_enabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
              {area.description && (
                <p className="text-gray-600 mb-4">{area.description}</p>
              )}
              <div className="flex items-center space-x-6 text-sm text-gray-500">
                <div>
                  <span className="font-medium">ID:</span> {area.id}
                </div>
                <div>
                  <span className="font-medium">Created:</span>{' '}
                  {new Date(area.createdAt).toLocaleString()}
                </div>
                {area.last_executed && (
                  <div>
                    <span className="font-medium">Last Executed:</span> {area.last_executed}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleToggleStatus}
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  area.is_enabled
                    ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                }`}
              >
                {area.is_enabled ? 'Disable' : 'Enable'}
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 text-sm font-medium bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Delete Area
              </button>
              <button
                onClick={() => router.push('/admin/areas')}
                className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
              >
                Back
              </button>
            </div>
          </div>
        </div>

        {/* Owner Information */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Owner Information</h3>
          {area.User ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-600">Name:</span>
                <span className="text-sm font-medium text-gray-900">{area.User.name}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-600">Email:</span>
                <span className="text-sm font-medium text-gray-900">{area.User.email}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-600">User ID:</span>
                <span className="text-sm font-medium text-gray-900">{area.User.id}</span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-500">User ID: {area.user_id}</p>
          )}
        </div>

        {/* Actions */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Actions ({actions.length})
          </h3>
          {actions.length === 0 ? (
            <p className="text-sm text-gray-500">No actions configured</p>
          ) : (
            <div className="space-y-3">
              {actions.map((action) => (
                <div
                  key={action.id}
                  className="border rounded-lg p-4 hover:bg-gray-50"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="text-sm font-medium text-gray-900">
                        {action.action_code}
                      </span>
                      <span className="ml-2 text-xs text-gray-500">ID: {action.id}</span>
                    </div>
                  </div>
                  <div className="mt-2">
                    <span className="text-xs text-gray-600 font-medium">Payload:</span>
                    <pre className="mt-1 text-xs bg-gray-100 p-2 rounded overflow-x-auto">
                      {JSON.stringify(action.payload, null, 2)}
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reactions */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Reactions ({reactions.length})
          </h3>
          {reactions.length === 0 ? (
            <p className="text-sm text-gray-500">No reactions configured</p>
          ) : (
            <div className="space-y-3">
              {reactions.map((reaction) => (
                <div
                  key={reaction.id}
                  className="border rounded-lg p-4 hover:bg-gray-50"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="text-sm font-medium text-gray-900">
                        {reaction.reaction_code}
                      </span>
                      <span className="ml-2 text-xs text-gray-500">ID: {reaction.id}</span>
                    </div>
                  </div>
                  <div className="mt-2">
                    <span className="text-xs text-gray-600 font-medium">Payload:</span>
                    <pre className="mt-1 text-xs bg-gray-100 p-2 rounded overflow-x-auto">
                      {JSON.stringify(reaction.payload, null, 2)}
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

