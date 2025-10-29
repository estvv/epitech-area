'use client';

import React, { useEffect, useState } from 'react';
import { AdminApi, type DashboardStats } from '@/lib/api/admin';
import { UserApi, type CurrentUser } from '@/lib/api/user';
import AdminLayout from '@/components/AdminLayout';

export default function AdminDashboardPage() {
  const [me, setMe] = useState<CurrentUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    (async () => {
      setAuthLoading(true);
      try {
        const current = await UserApi.getCurrentUser();
        setMe(current);
        if (current.role === 'admin') {
          loadStats();
        }
      } catch (e) {
        setMe(null);
      } finally {
        setAuthLoading(false);
      }
    })();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    setError(undefined);
    try {
      const data = await AdminApi.getDashboardStats();
      setStats(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load statistics');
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

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-2xl font-bold text-gray-900">Welcome back, {me.name}</h2>
          <p className="text-gray-600 mt-1">Platform overview and statistics</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">{error}</p>
            <button
              onClick={loadStats}
              className="mt-2 text-sm text-red-600 hover:text-red-700 underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center h-64">
            <div className="text-gray-600">Loading statistics...</div>
          </div>
        )}

        {stats && !loading && (
          <>
            {/* Overview Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Total Users"
                value={stats.users.total}
                subtitle={`${stats.users.recentlyJoined} new this week`}
                icon="users"
                color="blue"
              />
              <StatCard
                title="Total Areas"
                value={stats.areas.total}
                subtitle={`${stats.areas.enabled} enabled`}
                icon="link"
                color="green"
              />
              <StatCard
                title="Total Actions"
                value={stats.actions.total}
                subtitle="Across all areas"
                icon="zap"
                color="purple"
              />
              <StatCard
                title="Total Reactions"
                value={stats.reactions.total}
                subtitle="Across all areas"
                icon="target"
                color="orange"
              />
            </div>

            {/* Detailed Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* User Statistics */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">User Statistics</h3>
                <div className="space-y-3">
                  <StatRow label="Total Users" value={stats.users.total} />
                  <StatRow label="Admin Users" value={stats.users.admins} />
                  <StatRow label="Confirmed Email" value={stats.users.confirmed} />
                  <StatRow label="Google Connected" value={stats.users.withGoogle} />
                  <StatRow label="GitHub Connected" value={stats.users.withGithub} />
                  <StatRow
                    label="New Users (7 days)"
                    value={stats.users.recentlyJoined}
                    highlight
                  />
                </div>
              </div>

              {/* Area Statistics */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Area Statistics</h3>
                <div className="space-y-3">
                  <StatRow label="Total Areas" value={stats.areas.total} />
                  <StatRow label="Enabled Areas" value={stats.areas.enabled} />
                  <StatRow label="Disabled Areas" value={stats.areas.disabled} />
                  <StatRow
                    label="New Areas (7 days)"
                    value={stats.areas.recentlyCreated}
                    highlight
                  />
                  <div className="pt-2 mt-2 border-t">
                    <StatRow label="Total Actions" value={stats.actions.total} />
                    <StatRow label="Total Reactions" value={stats.reactions.total} />
                  </div>
                </div>
              </div>

              {/* Service Statistics */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Service Statistics</h3>
                <div className="space-y-3">
                  <StatRow label="Total Services" value={stats.services.total} />
                  <StatRow label="Total Connections" value={stats.services.totalConnections} />
                  <StatRow
                    label="Avg. Connections per Service"
                    value={
                      stats.services.total > 0
                        ? (stats.services.totalConnections / stats.services.total).toFixed(1)
                        : '0'
                    }
                  />
                </div>
              </div>

              {/* Top Users */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Users by Areas</h3>
                {stats.topUsers && stats.topUsers.length > 0 ? (
                  <div className="space-y-2">
                    {stats.topUsers.slice(0, 5).map((user, index) => (
                      <div
                        key={user.user_id}
                        className="flex items-center justify-between py-2 border-b last:border-b-0"
                      >
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                          <span className="text-sm text-gray-700">User ID: {user.user_id}</span>
                        </div>
                        <span className="text-sm font-semibold text-blue-600">
                          {user.area_count} areas
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No data available</p>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <QuickActionButton href="/admin/user_management" icon="users" label="Manage Users" />
                <QuickActionButton href="/admin/areas" icon="link" label="Manage Areas" />
                <QuickActionButton href="/admin/services" icon="settings" label="View Services" />
                <QuickActionButton href="/admin/activity" icon="activity" label="View Activity" />
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle: string;
  icon: string;
  color: 'blue' | 'green' | 'purple' | 'orange';
}

function StatCard({ title, value, subtitle, icon, color }: StatCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
  };

  const getIcon = (iconName: string) => {
    const iconClass = "w-6 h-6";
    switch (iconName) {
      case 'users':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
          </svg>
        );
      case 'link':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
        );
      case 'zap':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        );
      case 'target':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      default:
        return <div className={iconClass}></div>;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
        </div>
        <div className={`w-12 h-12 rounded-lg ${colorClasses[color]} flex items-center justify-center`}>
          {getIcon(icon)}
        </div>
      </div>
    </div>
  );
}

interface StatRowProps {
  label: string;
  value: number | string;
  highlight?: boolean;
}

function StatRow({ label, value, highlight }: StatRowProps) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className={`text-sm ${highlight ? 'font-medium text-gray-900' : 'text-gray-600'}`}>
        {label}
      </span>
      <span className={`text-sm font-semibold ${highlight ? 'text-blue-600' : 'text-gray-900'}`}>
        {value}
      </span>
    </div>
  );
}

interface QuickActionButtonProps {
  href: string;
  icon: string;
  label: string;
}

function QuickActionButton({ href, icon, label }: QuickActionButtonProps) {
  const getIcon = (iconName: string) => {
    const iconClass = "w-6 h-6 text-gray-600";
    switch (iconName) {
      case 'users':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
          </svg>
        );
      case 'link':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
        );
      case 'settings':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        );
      case 'activity':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        );
      default:
        return <div className={iconClass}></div>;
    }
  };

  return (
    <a
      href={href}
      className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-gray-50 transition-colors"
    >
      <div className="mb-2">{getIcon(icon)}</div>
      <span className="text-sm font-medium text-gray-700 text-center">{label}</span>
    </a>
  );
}

