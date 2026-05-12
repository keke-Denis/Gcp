/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'react-toastify';
import { api, setApiToken } from '@/lib/api';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    company?: string;
  }) => Promise<void>;
  logout: () => void;
}

interface RegisteredUser extends User {
  password: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_USER_KEY = 'auth_user';
const AUTH_TOKEN_KEY = 'auth_token';
const REGISTERED_USERS_KEY = 'registered_users';

const buildUserFromEmail = (email: string) => {
  const [localPart] = email.split('@');
  const [firstName = 'Utilisateur', lastName = ''] = localPart.split('.');
  return {
    id: `user_${email}`,
    firstName: firstName.charAt(0).toUpperCase() + firstName.slice(1),
    lastName: lastName.charAt(0).toUpperCase() + lastName.slice(1),
    email,
  };
};

const getStoredUser = (): User | null => {
  const stored = localStorage.getItem(AUTH_USER_KEY);
  return stored ? JSON.parse(stored) : null;
};

const getStoredToken = (): string | null => {
  return localStorage.getItem(AUTH_TOKEN_KEY);
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => getStoredUser());
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (token) {
      setApiToken(token);
    }
  }, [token]);

  const saveUser = useCallback((userData: User | null, authToken: string | null = null) => {
    setUser(userData);
    setToken(authToken);
    if (userData) {
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(userData));
    } else {
      localStorage.removeItem(AUTH_USER_KEY);
    }

    if (authToken) {
      localStorage.setItem(AUTH_TOKEN_KEY, authToken);
    } else if (userData === null) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/login', {
        username: email,
        password,
      });

      // Délai de 3s pour montrer le chargement
      await new Promise((resolve) => setTimeout(resolve, 3000));

      const authToken = response.data?.token;
      if (!authToken) {
        throw new Error('Aucun token reçu du serveur');
      }

      setApiToken(authToken);
      const userData: User = {
        ...buildUserFromEmail(email),
        company: 'Candidate Manager',
      };

      saveUser(userData, authToken);
      toast.success(`Bienvenue ${userData.firstName} ! 🎉`, {
        position: 'top-right',
        autoClose: 3000,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Échec de la connexion';
      toast.error(`Erreur : ${errorMessage}`, {
        position: 'top-right',
        autoClose: 3000,
      });
      throw new Error(errorMessage, { cause: error });
    } finally {
      setIsLoading(false);
    }
  }, [saveUser]);

  const register = useCallback(
    async (data: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      company?: string;
    }) => {
      setIsLoading(true);
      try {
        const users: RegisteredUser[] = JSON.parse(localStorage.getItem(REGISTERED_USERS_KEY) || '[]');
        if (users.some((u) => u.email === data.email)) {
          throw new Error('Email already registered');
        }

        const newUser = {
          id: `user_${Date.now()}`,
          ...data,
        };

        users.push(newUser);
        localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users));

        const userData: User = {
          id: newUser.id,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          email: newUser.email,
          company: newUser.company,
        };

        saveUser(userData, null);
      } catch (error) {
        if (error instanceof Error) {
          throw new Error(error.message, { cause: error });
        }
        throw new Error('Registration failed', { cause: error });
      } finally {
        setIsLoading(false);
      }
    },
    [saveUser]
  );

  const logout = useCallback(() => {
    saveUser(null, null);
    toast.info('Vous avez été déconnecté', {
      position: 'top-right',
      autoClose: 2000,
    });
  }, [saveUser]);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      login,
      register,
      logout,
    }),
    [user, isLoading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
