import { API_BASE_URL, ApiException } from './api';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  password?: string | null;
  google_id?: string | null;
  github_id?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  role: string;
  password?: string;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  role?: string;
  password?: string | null;
}

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CurrentUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

export class UserApi {
  private static baseUrl = `${API_BASE_URL}/api/users`;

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
        throw new ApiException(response.status, data.error || 'An error occured.', data);
      }
      return data as T;
    } catch (err: any) {
      if (err instanceof ApiException) throw err;
      throw new ApiException(0, 'Connexion error.', err);
    }
  }

  static async getCurrentUser(): Promise<UserProfile> {
    return this.request<UserProfile>('/me');
  }

  static list(): Promise<User[]> {
    return this.request<User[]>('');
  }

  static get(id: number): Promise<User> {
    return this.request<User>(`/${id}`);
  }

  static create(body: CreateUserRequest): Promise<User> {
    return this.request<User>('', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  static update(id: number, body: UpdateUserRequest): Promise<User> {
    return this.request<User>(`/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  static remove(id: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/${id}`, {
      method: 'DELETE',
    });
  }
}
