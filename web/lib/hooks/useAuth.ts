'use client'

import { useState, useEffect } from 'react';
import { AuthApi, AuthUtils, ApiException, LoginRequest, RegisterRequest } from '../api';

export interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: { id: number } | null;
  error: string | null;
}

export interface AuthActions {
  login: (credentials: LoginRequest) => Promise<boolean>;
  register: (userData: RegisterRequest) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export function useAuth(): AuthState & AuthActions {
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
    user: null,
    error: null,
  });

  // Vérifier l'authentification au chargement
  useEffect(() => {
    const token = AuthUtils.getToken();
    setState(prev => ({
      ...prev,
      isAuthenticated: !!token,
      isLoading: false,
    }));
  }, []);

  const login = async (credentials: LoginRequest): Promise<boolean> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await AuthApi.login(credentials);

      // Sauvegarder le token si fourni
      if (response.token) {
        AuthUtils.saveToken(response.token);
      }

      setState(prev => ({
        ...prev,
        isAuthenticated: true,
        user: { id: response.user_id },
        isLoading: false,
        error: null,
      }));

      return true;
    } catch (error) {
      const errorMessage = error instanceof ApiException
        ? error.message
        : 'Erreur de connexion';

      setState(prev => ({
        ...prev,
        isAuthenticated: false,
        user: null,
        isLoading: false,
        error: errorMessage,
      }));

      return false;
    }
  };

  const register = async (userData: RegisterRequest): Promise<boolean> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await AuthApi.register(userData);

      // Sauvegarder le token si fourni
      if (response.token) {
        AuthUtils.saveToken(response.token);
      }

      setState(prev => ({
        ...prev,
        isAuthenticated: true,
        user: { id: response.user_id },
        isLoading: false,
        error: null,
      }));

      return true;
    } catch (error) {
      const errorMessage = error instanceof ApiException
        ? error.message
        : 'Erreur lors de l\'inscription';

      setState(prev => ({
        ...prev,
        isAuthenticated: false,
        user: null,
        isLoading: false,
        error: errorMessage,
      }));

      return false;
    }
  };

  const logout = async (): Promise<void> => {
    setState(prev => ({ ...prev, isLoading: true }));

    try {
      await AuthApi.logout();
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    } finally {
      // Nettoyer l'état local même si la requête échoue
      AuthUtils.removeToken();
      setState({
        isAuthenticated: false,
        isLoading: false,
        user: null,
        error: null,
      });
    }
  };

  const clearError = () => {
    setState(prev => ({ ...prev, error: null }));
  };

  return {
    ...state,
    login,
    register,
    logout,
    clearError,
  };
}
