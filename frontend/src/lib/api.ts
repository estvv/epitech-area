// Configuration de l'API
const API_BASE_URL = process.env.SECURE_BACKEND_URL || 'https://localhost:8888';

// Types pour les requêtes d'authentification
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

// Classe pour gérer les erreurs API
export class ApiException extends Error {
  constructor(
    public status: number,
    public message: string,
    public data?: any
  ) {
    super(message);
    this.name = 'ApiException';
  }
}

// Client API pour l'authentification
export class AuthApi {
  private static baseUrl = `${API_BASE_URL}/api/auth`;

  private static async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include', // les cookies
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new ApiException(
          response.status,
          data.error || 'Une erreur est survenue',
          data
        );
      }

      return data;
    } catch (error) {
      if (error instanceof ApiException) {
        throw error;
      }

      // Erreur réseau ou autre
      throw new ApiException(
        0,
        'Erreur de connexion au serveur. Vérifiez votre connexion internet.',
        error
      );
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

// gestion des tokens
export class AuthUtils {
  static saveToken(token: string) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }

  static getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_token');
    }
    return null;
  }

  static removeToken() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }

  static isAuthenticated(): boolean {
    return this.getToken() !== null;
  }

}

// Client API pour les utilisateurs
export class UserApi {
  private static baseUrl = `${API_BASE_URL}/api/users`;

  private static async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include', // Important pour envoyer les cookies
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new ApiException(
          response.status,
          data.error || 'Une erreur est survenue',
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
        'Erreur de connexion au serveur. Vérifiez votre connexion internet.',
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

// Client API pour les services
export class ServiceApi {
  private static baseUrl = `${API_BASE_URL}/api/services`;

  private static async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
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
          data.error || 'Une erreur est survenue',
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
        'Erreur de connexion au serveur.',
        error
      );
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

// Client API pour les areas
export class AreaApi {
  private static baseUrl = `${API_BASE_URL}/api/areas`;

  private static async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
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
          data.error || 'Une erreur est survenue',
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
        'Erreur de connexion au serveur.',
        error
      );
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

  static async createAreaAction(
    areaId: number,
    data: CreateAreaActionRequest
  ): Promise<any> {
    return this.request<any>(`/${areaId}/actions`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async createAreaReaction(
    areaId: number,
    data: CreateAreaReactionRequest
  ): Promise<any> {
    return this.request<any>(`/${areaId}/reactions`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}
