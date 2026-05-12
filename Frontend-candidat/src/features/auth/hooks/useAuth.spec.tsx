import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { ReactNode } from 'react';

vi.mock('react-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

import { toast } from 'react-toastify';
import { api } from '@/lib/api';
import { AuthProvider, useAuth } from '@/features/auth/hooks/useAuth';

type ToastMock = {
  success: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
  info: (...args: unknown[]) => void;
};

const mockedToast = toast as ToastMock;

const AuthWrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>;

it('renders AuthProvider children without error', () => {
  render(
    <AuthProvider>
      <div>ok</div>
    </AuthProvider>,
  );
  expect(screen.getByText('ok')).toBeInTheDocument();
});

it('useAuth returns context inside AuthProvider', () => {
  const { result } = renderHook(() => useAuth(), { wrapper: AuthWrapper });
  expect(result.current).toBeDefined();
});

it('renderHook helper works', async () => {
  const { result } = renderHook(() => useAuth(), { wrapper: AuthWrapper });
  await waitFor(() => expect(result.current).toBeDefined());
});

describe('useAuth hook', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    vi.useRealTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('connecte un utilisateur et sauvegarde le token', async () => {
    const apiPost = vi.spyOn(api, 'post').mockResolvedValue({ data: { token: 'token-123' } });
    vi.useFakeTimers();
    const { result } = renderHook(() => useAuth(), { wrapper: AuthWrapper });

    await act(async () => {
      const loginPromise = result.current.login('john.doe@example.com', 'password');
      await vi.advanceTimersByTimeAsync(3000);
      await loginPromise;
    });

    expect(result.current.isAuthenticated).toBe(true);

    expect(localStorage.getItem('auth_token')).toBe('token-123');
    expect(localStorage.getItem('auth_user')).toContain('john.doe@example.com');
    expect(mockedToast.success).toHaveBeenCalledWith(expect.stringContaining('Bienvenue'), expect.objectContaining({ position: 'top-right' }));
    expect(apiPost).toHaveBeenCalledWith('/auth/login', {
      username: 'john.doe@example.com',
      password: 'password',
    });
  });

  it('affiche une erreur lorsque le login échoue', async () => {
    vi.spyOn(api, 'post').mockRejectedValue(new Error('Identifiants invalides'));
    const { result } = renderHook(() => useAuth(), { wrapper: AuthWrapper });

    await act(async () => {
      await expect(result.current.login('john.doe@example.com', 'wrong')).rejects.toThrow('Identifiants invalides');
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(mockedToast.error).toHaveBeenCalledWith(expect.stringContaining('Erreur : Identifiants invalides'), expect.objectContaining({ position: 'top-right' }));
  });

  it('enregistre un nouvel utilisateur et le stocke localement', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper: AuthWrapper });

    await act(async () => {
      await result.current.register({
        firstName: 'Alice',
        lastName: 'Martin',
        email: 'alice.martin@example.com',
        password: 'password',
        company: 'Candidate Manager',
      });
    });

    await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
    expect(localStorage.getItem('registered_users')).toContain('alice.martin@example.com');
  });

  it('refuse l’inscription si l’email est déjà enregistré', async () => {
    localStorage.setItem(
      'registered_users',
      JSON.stringify([
        { id: 'user_1', firstName: 'Alice', lastName: 'Martin', email: 'duplicate@example.com', password: 'pass' },
      ]),
    );

    const { result } = renderHook(() => useAuth(), { wrapper: AuthWrapper });

    await act(async () => {
      await expect(
        result.current.register({
          firstName: 'Alice',
          lastName: 'Martin',
          email: 'duplicate@example.com',
          password: 'password',
          company: 'Candidate Manager',
        }),
      ).rejects.toThrow('Email already registered');
    });
  });

  it('déconnecte un utilisateur et nettoie le stockage', async () => {
    vi.spyOn(api, 'post').mockResolvedValue({ data: { token: 'token-123' } });
    vi.useFakeTimers();
    const { result } = renderHook(() => useAuth(), { wrapper: AuthWrapper });

    await act(async () => {
      const loginPromise = result.current.login('john.doe@example.com', 'password');
      await vi.advanceTimersByTimeAsync(3000);
      await loginPromise;
    });
    expect(result.current.isAuthenticated).toBe(true);

    act(() => {
      result.current.logout();
    });

    expect(localStorage.getItem('auth_user')).toBeNull();
    expect(localStorage.getItem('auth_token')).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(mockedToast.info).toHaveBeenCalledWith('Vous avez été déconnecté', expect.objectContaining({ position: 'top-right' }));
  });

  it('renvoie une erreur si useAuth est utilisé hors du provider', () => {
    expect(() => renderHook(() => useAuth())).toThrow('useAuth must be used within an AuthProvider');
  });
});
