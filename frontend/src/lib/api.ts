const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://localhost:8888';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  user_id: number;
  token?: string;
}

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiError {
  error: string;
}

export class ApiException extends Error {
  constructor(public status: number, public message: string, public data?: any) {
    super(message);
    this.name = 'ApiException';
  }
}

export class AuthApi {
  private static baseUrl = `${API_BASE_URL}/api/auth`;

  private static async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include',
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new ApiException(response.status, data.error || 'An error occured.', data);
      }

      return data;
    } catch (error) {
      if (error instanceof ApiException) {
        throw error;
      }
      throw new ApiException(0, 'Connexion error.', error);
    }
  }

  static async login(credentials: LoginRequest): Promise<AuthResponse> {
    return this.request<AuthResponse>('/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  static async register(userData: RegisterRequest): Promise<AuthResponse> {
    return this.request<AuthResponse>('/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  static async logout(): Promise<{ message: string }> {
    return this.request<{ message: string }>('/logout', {
      method: 'POST',
    });
  }
}

export class UserApi {
  private static baseUrl = `${API_BASE_URL}/api/users`;

  private static async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include',
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new ApiException(
          response.status,
          data.error || 'An error occured.',
          data
        );
      }

      return data;
    } catch (error) {
      if (error instanceof ApiException) {
        throw error;
      }

      throw new ApiException(
        0,
        'Connexion error. Vérifiez votre connexion internet.',
        error
      );
    }
  }

  static async getCurrentUser(): Promise<UserProfile> {
    return this.request<UserProfile>('/me');
  }
}

// Types pour les services et areas
export interface Service {
  id: number;
  code: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
}

export interface Action {
  id: number;
  code: string;
  name: string;
  description?: string;
  service_id: number;
  service?: Service;
  icon?: string;
}

export interface Reaction {
  id: number;
  code: string;
  name: string;
  description?: string;
  service_id: number;
  service?: Service;
  icon?: string;
}

export interface Area {
  id: number;
  name: string;
  description?: string;
  enabled: boolean;
  user_id: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAreaRequest {
  name: string;
  description?: string;
}

export interface CreateAreaActionRequest {
  action_code: string;
  payload: any;
}

export interface CreateAreaReactionRequest {
  reaction_code: string;
  payload: any;
}

export class ServiceApi {
  private static baseUrl = `${API_BASE_URL}/api/services`;

  private static async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include',
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new ApiException(response.status, data.error || 'An error occured.', data);
      }

      return data;
    } catch (error) {
      if (error instanceof ApiException) {
        throw error;
      }

      throw new ApiException(0, 'Connexion error.', error);
    }
  }

  static async getServices(): Promise<Service[]> {
    return this.request<Service[]>('');
  }

  static async getServiceById(code: string): Promise<Service> {
    return this.request<Service>(`/${code}`);
  }

  static async getServiceActions(code: string): Promise<Action[]> {
    return this.request<Action[]>(`/${code}/actions`);
  }

  static async getServiceReactions(code: string): Promise<Reaction[]> {
    return this.request<Reaction[]>(`/${code}/reactions`);
  }

  static getServiceLoginUrl(code: string): string {
    return `${this.baseUrl}/${code}/login`;
  }
}

export class AreaApi {
  private static baseUrl = `${API_BASE_URL}/api/areas`;

  private static async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include',
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new ApiException(response.status, data.error || 'An error occured.', data);
      }

      return data;
    } catch (error) {
      if (error instanceof ApiException) {
        throw error;
      }

      throw new ApiException(0, 'Connexion error.', error);
    }
  }

  static async getAreas(): Promise<Area[]> {
    return this.request<Area[]>('');
  }

  static async createArea(data: CreateAreaRequest): Promise<Area> {
    return this.request<Area>('', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async getAreaById(id: number): Promise<Area> {
    return this.request<Area>(`/${id}`);
  }

  static async updateArea(id: number, data: Partial<CreateAreaRequest>): Promise<Area> {
    return this.request<Area>(`/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  static async deleteArea(id: number): Promise<void> {
    return this.request<void>(`/${id}`, {
      method: 'DELETE',
    });
  }

  static async enableArea(id: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/${id}/enable`, {
      method: 'POST',
    });
  }

  static async disableArea(id: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/${id}/disable`, {
      method: 'POST',
    });
  }

  static async createAreaAction(areaId: number, data: CreateAreaActionRequest): Promise<any> {
    return this.request<any>(`/${areaId}/actions`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async createAreaReaction(areaId: number, data: CreateAreaReactionRequest): Promise<any> {
    return this.request<any>(`/${areaId}/reactions`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}
