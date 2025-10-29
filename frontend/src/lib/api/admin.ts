import { API_BASE_URL, ApiException } from './api';

export interface DashboardStats {
  users: {
    total: number;
    admins: number;
    confirmed: number;
    withGoogle: number;
    withGithub: number;
    recentlyJoined: number;
  };
  areas: {
    total: number;
    enabled: number;
    disabled: number;
    recentlyCreated: number;
  };
  actions: {
    total: number;
  };
  reactions: {
    total: number;
  };
  services: {
    total: number;
    totalConnections: number;
  };
  topUsers: Array<{
    user_id: number;
    area_count: number;
  }>;
}

export interface AdminArea {
  id: number;
  user_id: number;
  name: string;
  description: string;
  is_enabled: boolean;
  last_executed?: string;
  createdAt: string;
  updatedAt: string;
  User?: {
    id: number;
    name: string;
    email: string;
  };
}

export interface AdminAreaDetails {
  area: AdminArea;
  actions: Array<{
    id: number;
    area_id: number;
    action_code: string;
    payload: any;
  }>;
  reactions: Array<{
    id: number;
    area_id: number;
    reaction_code: string;
    payload: any;
  }>;
}

export interface ServiceWithStats {
  code: string;
  name: string;
  connectionCount: number;
}

export interface ServiceDetails {
  service: {
    code: string;
    name: string;
  };
  connections: Array<{
    id: number;
    user_id: number;
    service_code: string;
    api_key: string;
    refresh_key?: string;
    expires_at?: string;
    User?: {
      id: number;
      name: string;
      email: string;
    };
  }>;
}

export interface ActivityLog {
  type: 'area_created' | 'user_registered';
  timestamp: string;
  data: any;
}

export class AdminApi {
  private static baseUrl = `${API_BASE_URL}/api/admin`;

  private static async request<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      credentials: 'include',
      ...options,
    };
    try {
      const response = await fetch(url, config);
      const data = await response.json();
      if (!response.ok) {
        throw new ApiException(response.status, data.error || 'An error occurred.', data);
      }
      return data as T;
    } catch (err: unknown) {
      if (err instanceof ApiException) throw err;
      throw new ApiException(0, 'Connection error.', err);
    }
  }

  // Dashboard statistics
  static async getDashboardStats(): Promise<DashboardStats> {
    return this.request<DashboardStats>('/stats');
  }

  // Areas management
  static async getAllAreas(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: 'all' | 'enabled' | 'disabled';
  }): Promise<{
    areas: AdminArea[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.set('page', params.page.toString());
    if (params?.limit) queryParams.set('limit', params.limit.toString());
    if (params?.search) queryParams.set('search', params.search);
    if (params?.status) queryParams.set('status', params.status);

    const query = queryParams.toString();
    return this.request(`/areas${query ? `?${query}` : ''}`);
  }

  static async getAreaById(id: number): Promise<AdminAreaDetails> {
    return this.request<AdminAreaDetails>(`/areas/${id}`);
  }

  static async deleteArea(id: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/areas/${id}`, {
      method: 'DELETE',
    });
  }

  static async toggleAreaStatus(id: number, is_enabled: boolean): Promise<AdminArea> {
    return this.request<AdminArea>(`/areas/${id}/toggle`, {
      method: 'PATCH',
      body: JSON.stringify({ is_enabled }),
    });
  }

  // Services management
  static async getAllServices(): Promise<ServiceWithStats[]> {
    return this.request<ServiceWithStats[]>('/services');
  }

  static async getServiceByCode(code: string): Promise<ServiceDetails> {
    return this.request<ServiceDetails>(`/services/${code}`);
  }

  // Activity logs
  static async getActivityLogs(limit?: number): Promise<ActivityLog[]> {
    const query = limit ? `?limit=${limit}` : '';
    return this.request<ActivityLog[]>(`/activity${query}`);
  }
}

