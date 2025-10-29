'use client';

import React, { useEffect, useState } from 'react';
import { AdminApi, type ActivityLog } from '@/lib/api/admin';
import { UserApi, type CurrentUser } from '@/lib/api/user';
import AdminLayout from '@/components/AdminLayout';

export default function AdminActivityPage() {
  const [me, setMe] = useState<CurrentUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [limit, setLimit] = useState(50);

  useEffect(() => {
    (async () => {
      setAuthLoading(true);
      try {
        const current = await UserApi.getCurrentUser();
        setMe(current);
        if (current.role === 'admin') {
          loadActivities();
        }
      } catch (e) {
        setMe(null);
      } finally {
        setAuthLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (me?.role === 'admin') {
      loadActivities();
    }
  }, [limit, me]);

  const loadActivities = async () => {
    setLoading(true);
    setError(undefined);
    try {
      const data = await AdminApi.getActivityLogs(limit);
      setActivities(data);
    } catch (e: unknown) {
      setError((e as Error)?.message || 'Failed to load activity logs');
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
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Activity Logs</h2>
              <p className="text-gray-600 mt-1">Recent activity across the platform.</p>
            </div>
            <div className="flex items-center space-x-3">
              <label className="text-sm text-gray-600">Show:</label>
              <select
                value={limit}
                onChange={(e) => setLimit(parseInt(e.target.value))}
                className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={25}>Last 25</option>
                <option value={50}>Last 50</option>
                <option value={100}>Last 100</option>
              </select>
              <button
                onClick={loadActivities}
                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700"
              >
                Refresh
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">{error}</p>
            <button
              onClick={loadActivities}
              className="mt-2 text-sm text-red-600 hover:text-red-700 underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Activity Timeline */}
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-600">Loading activities...</div>
          ) : activities.length === 0 ? (
            <div className="p-8 text-center text-gray-600">No activities found.</div>
          ) : (
            <div className="divide-y divide-gray-200">
              {activities.map((activity, index) => (
                <ActivityItem key={index} activity={activity} />
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

interface ActivityItemProps {
  activity: ActivityLog;
}

function ActivityItem({ activity }: ActivityItemProps) {
  const getActivityIcon = (type: string): string => {
    switch (type) {
      case 'area_created':
        return '🔗';
      case 'user_registered':
        return '👤';
      default:
        return '📝';
    }
  };

  const getActivityColor = (type: string): string => {
    switch (type) {
      case 'area_created':
        return 'bg-blue-50 text-blue-700';
      case 'user_registered':
        return 'bg-green-50 text-green-700';
      default:
        return 'bg-gray-50 text-gray-700';
    }
  };

  const formatActivityText = (activity: ActivityLog): string => {
    switch (activity.type) {
      case 'area_created':
        return `New area created: "${activity.data.area?.name}" by ${activity.data.user?.name || 'Unknown'}`;
      case 'user_registered':
        return `New user registered: ${activity.data.user?.name} (${activity.data.user?.email})`;
      default:
        return 'Activity logged';
    }
  };

  const formatTimestamp = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="p-6 hover:bg-gray-50 transition-colors">
      <div className="flex items-start space-x-4">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getActivityColor(activity.type)} flex-shrink-0`}>
          <span className="text-xl">{getActivityIcon(activity.type)}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-900">{formatActivityText(activity)}</p>
          <div className="mt-1 flex items-center space-x-4 text-xs text-gray-500">
            <span>{formatTimestamp(activity.timestamp)}</span>
            <span>•</span>
            <span>{new Date(activity.timestamp).toLocaleString()}</span>
          </div>
          {activity.type === 'area_created' && activity.data.area && (
            <div className="mt-2 text-xs text-gray-600 bg-gray-50 p-2 rounded">
              <span className="font-medium">Area ID:</span> {activity.data.area.id}
            </div>
          )}
          {activity.type === 'user_registered' && activity.data.user && (
            <div className="mt-2 text-xs text-gray-600 bg-gray-50 p-2 rounded">
              <div className="flex items-center space-x-4">
                <span><span className="font-medium">User ID:</span> {activity.data.user.id}</span>
                <span><span className="font-medium">Role:</span> {activity.data.user.role}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

