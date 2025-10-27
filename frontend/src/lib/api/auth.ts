import { API_BASE_URL, ApiException } from './api';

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
  email?: string;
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

  static async confirmEmail(token: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/confirm-email?token=${token}`, {
      method: 'GET',
    });
  }

  static async resendConfirmationEmail(email: string): Promise<{ message: string }> {
    return this.request<{ message: string }>('/resend-confirmation-email', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }
}
