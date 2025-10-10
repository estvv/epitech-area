'use client'

import { useState, useEffect, useCallback } from 'react';
import { AuthApi, LoginRequest, RegisterRequest,  } from '@/lib/api/auth';
import { UserApi, UserProfile } from '@/lib/api/user'
import { ApiException } from '@/lib/api/api'

export interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: UserProfile | null;
  error: string | null;
}

export interface AuthActions {
  login: (credentials: LoginRequest) => Promise<boolean>;
  register: (userData: RegisterRequest) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
  fetchUser: () => Promise<void>;
}

export function useAuth(): AuthState & AuthActions {
  const [state, setState] = useState<AuthState>({ isAuthenticated: false, isLoading: true, user: null, error: null });

  const fetchUser = useCallback(async (): Promise<void> => {
    try {
      const user = await UserApi.getCurrentUser();
      setState(prev => ({ ...prev, user, isAuthenticated: true, isLoading: false }));
    } catch (error) {
      setState(prev => ({ ...prev, isAuthenticated: false, user: null, isLoading: false }));
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const login = async (credentials: LoginRequest): Promise<boolean> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      await AuthApi.login(credentials);

      await fetchUser();

      return true;
    } catch (error) {
      const errorMessage = error instanceof ApiException ? error.message : 'Connexion error.';

      setState(prev => ({ ...prev, isAuthenticated: false, user: null, isLoading: false, error: errorMessage }));

      return false;
    }
  };

  const register = async (userData: RegisterRequest): Promise<boolean> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      await AuthApi.register(userData);
      await fetchUser();

      return true;
    } catch (error) {
      const errorMessage = error instanceof ApiException ? error.message : 'Register error.';

      setState(prev => ({ ...prev, isAuthenticated: false, user: null, isLoading: false, error: errorMessage }));
      return false;
    }
  };

  const logout = async (): Promise<void> => {
    setState(prev => ({ ...prev, isLoading: true }));

    try {
      await AuthApi.logout();
    } catch (error) {
      console.error('Disconnexion error.', error);
    } finally {
      setState({ isAuthenticated: false, isLoading: false, user: null, error: null });
    }
  };

  const clearError = () => {
    setState(prev => ({ ...prev, error: null }));
  };

  return { ...state, login, register, logout, clearError, fetchUser };
}
