'use client'

import { useState, useEffect, useCallback } from 'react';
import { AuthApi, AuthUtils, UserApi, ApiException, LoginRequest, RegisterRequest, UserProfile } from '../api';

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
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
    user: null,
    error: null,
  });

  // Récupérer les informations de l'utilisateur
  const fetchUser = useCallback(async (): Promise<void> => {
    try {
      const user = await UserApi.getCurrentUser();
      setState(prev => ({
        ...prev,
        user,
        isAuthenticated: true,
        isLoading: false,
      }));
    } catch (error) {
      // Si l'erreur est 401, le token est invalide
      AuthUtils.removeToken();
      setState(prev => ({
        ...prev,
        isAuthenticated: false,
        user: null,
        isLoading: false,
      }));
    }
  }, []);

  // Vérifier l'authentification au chargement
  useEffect(() => {
    const token = AuthUtils.getToken();
    if (token) {
      fetchUser();
    } else {
      setState(prev => ({
        ...prev,
        isAuthenticated: false,
        isLoading: false,
      }));
    }
  }, [fetchUser]);

  const login = async (credentials: LoginRequest): Promise<boolean> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await AuthApi.login(credentials);

      // Sauvegarder le token si fourni
      if (response.token) {
        AuthUtils.saveToken(response.token);
      }

      // Récupérer les informations complètes de l'utilisateur
      await fetchUser();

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

      // Récupérer les informations complètes de l'utilisateur
      await fetchUser();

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
    fetchUser,
  };
}
