'use client';

import React, { useEffect, useState } from 'react';
import { AdminApi, type ServiceWithStats } from '@/lib/api/admin';
import { UserApi, type CurrentUser } from '@/lib/api/user';
import AdminLayout from '@/components/AdminLayout';
import Link from 'next/link';

export default function AdminServicesPage() {
  const [me, setMe] = useState<CurrentUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [services, setServices] = useState<ServiceWithStats[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    (async () => {
      setAuthLoading(true);
      try {
        const current = await UserApi.getCurrentUser();
        setMe(current);
        if (current.role === 'admin') {
          loadServices();
        }
      } catch (_) {
        setMe(null);
      } finally {
        setAuthLoading(false);
      }
    })();
  }, []);

  const loadServices = async () => {
    setLoading(true);
    setError(undefined);
    try {
      const data = await AdminApi.getAllServices();
      setServices(data);
    } catch (e: unknown) {
      setError((e as Error)?.message || 'Failed to load services');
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

  const totalConnections = services.reduce((sum, service) => sum + service.connectionCount, 0);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-2xl font-bold text-gray-900">Services Management</h2>
          <p className="text-gray-600 mt-1">View all available services and their connections.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Services</p>
                <p className="text-3xl font-bold text-gray-900">{services.length}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-2xl">
                🔌
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Connections</p>
                <p className="text-3xl font-bold text-gray-900">{totalConnections}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-green-50 text-green-600 flex items-center justify-center text-2xl">
                🔗
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Avg. per Service</p>
                <p className="text-3xl font-bold text-gray-900">
                  {services.length > 0 ? (totalConnections / services.length).toFixed(1) : '0'}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center text-2xl">
                📊
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">{error}</p>
            <button
              onClick={loadServices}
              className="mt-2 text-sm text-red-600 hover:text-red-700 underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Services Grid */}
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-600">Loading services...</div>
          ) : services.length === 0 ? (
            <div className="p-8 text-center text-gray-600">No services found.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
              {services.map((service) => (
                <Link
                  key={service.code}
                  href={`/admin/services/${service.code}`}
                  className="border rounded-lg p-6 hover:shadow-md transition-shadow bg-white hover:border-blue-300"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">{service.name}</h3>
                      <p className="text-xs text-gray-500 mt-1">{service.code}</p>
                    </div>
                    <div className="text-2xl">
                      {getServiceIcon(service.code)}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t">
                    <span className="text-sm text-gray-600">Connections</span>
                    <span className="text-lg font-bold text-blue-600">
                      {service.connectionCount}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

function getServiceIcon(code: string): string {
  const icons: { [key: string]: string } = {
    google: '📧',
    gmail: '📬',
    github: '🐙',
    spotify: '🎵',
    discord: '💬',
    openweather: '🌤️',
  };
  return icons[code.toLowerCase()] || '🔌';
}

