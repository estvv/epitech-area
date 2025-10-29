'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AdminApi, type ServiceDetails } from '@/lib/api/admin';
import { UserApi, type CurrentUser } from '@/lib/api/user';
import AdminLayout from '@/components/AdminLayout';

export default function AdminServiceDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const serviceCode = params.code as string;

  const [me, setMe] = useState<CurrentUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [serviceDetails, setServiceDetails] = useState<ServiceDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    (async () => {
      setAuthLoading(true);
      try {
        const current = await UserApi.getCurrentUser();
        setMe(current);
        if (current.role === 'admin') {
          loadServiceDetails();
        }
      } catch (e) {
        setMe(null);
      } finally {
        setAuthLoading(false);
      }
    })();
  }, [serviceCode]);

  const loadServiceDetails = async () => {
    setLoading(true);
    setError(undefined);
    try {
      const data = await AdminApi.getServiceByCode(serviceCode);
      setServiceDetails(data);
    } catch (e: unknown) {
      setError((e as Error)?.message || 'Failed to load service details');
    } finally {
      setLoading(false);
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
          <div className="text-gray-600">Loading service details...</div>
        </div>
      </AdminLayout>
    );
  }

  if (error || !serviceDetails) {
    return (
      <AdminLayout>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-red-800 mb-2">Error</h2>
          <p className="text-red-700">{error || 'Service not found'}</p>
          <button
            onClick={() => router.push('/admin/services')}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Back to Services
          </button>
        </div>
      </AdminLayout>
    );
  }

  const { service, connections } = serviceDetails;

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{service.name}</h2>
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <div>
                  <span className="font-medium">Code:</span> {service.code}
                </div>
                <div>
                  <span className="font-medium">Connections:</span> {connections.length}
                </div>
              </div>
            </div>
            <button
              onClick={() => router.push('/admin/services')}
              className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
            >
              Back
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Connections</p>
                <p className="text-3xl font-bold text-gray-900">{connections.length}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-2xl">
                🔗
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Active Connections</p>
                <p className="text-3xl font-bold text-gray-900">
                  {connections.filter((c) => !c.expires_at || new Date(c.expires_at) > new Date()).length}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-green-50 text-green-600 flex items-center justify-center text-2xl">
                ✅
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Expired Connections</p>
                <p className="text-3xl font-bold text-gray-900">
                  {connections.filter((c) => c.expires_at && new Date(c.expires_at) <= new Date()).length}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-red-50 text-red-600 flex items-center justify-center text-2xl">
                ⚠️
              </div>
            </div>
          </div>
        </div>

        {/* Connections Table */}
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <div className="px-6 py-4 border-b bg-gray-50">
            <h3 className="text-lg font-semibold text-gray-900">User Connections</h3>
          </div>
          {connections.length === 0 ? (
            <div className="p-8 text-center text-gray-600">No connections found for this service.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      API Key
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Has Refresh Token
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Expires At
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {connections.map((connection) => {
                    const isExpired = connection.expires_at && new Date(connection.expires_at) <= new Date();
                    return (
                      <tr key={connection.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {connection.id}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {connection.User ? (
                            <div>
                              <div className="font-medium">{connection.User.name}</div>
                              <div className="text-gray-500 text-xs">{connection.User.email}</div>
                            </div>
                          ) : (
                            <span className="text-gray-500">User #{connection.user_id}</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 font-mono">
                          <span className="bg-gray-100 px-2 py-1 rounded text-xs">
                            {connection.api_key.substring(0, 20)}...
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {connection.refresh_key ? (
                            <span className="text-green-600">✓ Yes</span>
                          ) : (
                            <span className="text-gray-400">✗ No</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {connection.expires_at
                            ? new Date(connection.expires_at).toLocaleString()
                            : 'Never'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              isExpired
                                ? 'bg-red-100 text-red-800'
                                : 'bg-green-100 text-green-800'
                            }`}
                          >
                            {isExpired ? 'Expired' : 'Active'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

