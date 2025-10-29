import { API_BASE_URL, ApiException } from './api';
import { Action } from './action';
import { Reaction } from './reaction';

export interface Service {
  id: number;
  code: string;
  name: string;
  auth_type: string;
  description?: string;
  icon?: string;
  color?: string;
}

export interface UserService {
  code: string;
  name: string;
  connected: boolean;
}

export interface ServiceKey {
  id: number;
  service_code: string;
  api_key: string;
  expires_at: Date;
  refresh_key?: string;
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

  static async getUserServices(): Promise<UserService[]> {
    const url = `${API_BASE_URL}/api/users/services`;
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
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

  static async disconnectService(code: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/${code}/disconnect`, {
      method: 'DELETE',
    });
  }

  static async refreshServiceToken(code: string): Promise<{ message: string }> {
    const url = `${this.baseUrl}/${code}/refresh_token`;
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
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

  static async saveApiKey(code: string, apiKey: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/${code}/api-key`, {
      method: 'POST',
      body: JSON.stringify({ api_key: apiKey }),
    });
  }
}
