// Configuration de l'API
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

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
