import { render, waitFor, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/features/auth/hooks/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../services/candidateService', () => ({
  candidateService: {
    listCandidates: vi.fn(),
    createCandidate: vi.fn(),
    updateCandidate: vi.fn(),
    deleteCandidate: vi.fn(),
    validateCandidate: vi.fn(),
    rejectCandidate: vi.fn(),
  },
}));

vi.mock('react-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

import { useCandidates } from './useCandidates';
import { candidateService } from '../services/candidateService';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { toast } from 'react-toastify';
import type { Candidate } from '../types';

const mockedUseAuth = vi.mocked(useAuth);
const mockedCandidateService = vi.mocked(candidateService, true);
const mockedToast = toast as unknown as {
  success: ReturnType<typeof vi.fn>;
  error: ReturnType<typeof vi.fn>;
  info: ReturnType<typeof vi.fn>;
};

const renderCandidatesHook = async () => {
  let result: ReturnType<typeof useCandidates> | null = null;

  const TestComponent = () => {
    result = useCandidates();
    return null;
  };

  render(<TestComponent />);

  await waitFor(() => {
    expect(result).not.toBeNull();
  });

  return {
    current: () => result!,
  };
};

describe('useCandidates hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedUseAuth.mockReturnValue({
      user: {
        id: 'user-1',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        company: 'Candidate Manager',
      },
      isLoading: false,
      isAuthenticated: true,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    });
  });

  it('récupère les candidats au montage lorsque l’utilisateur est authentifié', async () => {
    mockedCandidateService.listCandidates.mockResolvedValue({
      items: [
        {
          id: '1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
          position: 'Développeur',
          status: 'pending',
          experience: 3,
          skills: ['React'],
          appliedDate: '2025-01-01',
        },
      ],
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });

    const hook = await renderCandidatesHook();

    await waitFor(() => expect(hook.current().candidates).toHaveLength(1));
    expect(hook.current().pagination.total).toBe(1);
  });

  it('gère une erreur de récupération des candidats', async () => {
    mockedCandidateService.listCandidates.mockRejectedValue(new Error('Échec de chargement'));

    const hook = await renderCandidatesHook();

    await waitFor(() => expect(hook.current().error).toBe('Échec de chargement'));
    expect(hook.current().candidates).toEqual([]);
    expect(hook.current().pagination.page).toBe(1);
    expect(mockedToast.error).toHaveBeenCalledWith('Échec de chargement', expect.objectContaining({ position: 'top-right' }));
  });

  it('crée un candidat et met à jour la liste locale', async () => {
    const candidateData = {
      firstName: 'Alice',
      lastName: 'Martin',
      email: 'alice.martin@example.com',
      position: 'Product Manager',
      experience: 5,
      skills: ['Gestion'],
    };
    const createdCandidate = { ...candidateData, id: '2', status: 'pending' as const, appliedDate: '2025-01-01' };
    mockedCandidateService.createCandidate.mockResolvedValue(createdCandidate);

    const hook = await renderCandidatesHook();

    await act(async () => {
      const result = await hook.current().createCandidate(candidateData);
      expect(result).toEqual(createdCandidate);
    });

    await waitFor(() => expect(hook.current().candidates).toContainEqual(createdCandidate));
    expect(mockedToast.success).toHaveBeenCalledWith('Candidat créé avec succès ! 🎉', expect.objectContaining({ position: 'top-right' }));
  });

  it('gère une erreur lors de la création de candidat', async () => {
    mockedCandidateService.createCandidate.mockRejectedValue(new Error('Création impossible'));
    const hook = await renderCandidatesHook();

    await act(async () => {
      await expect(
        hook.current().createCandidate({
          firstName: 'Bob',
          lastName: 'Smith',
          email: 'bob.smith@example.com',
          position: 'UX',
          experience: 2,
          skills: ['Design'],
        }),
      ).rejects.toThrow('Création impossible');
    });

    expect(mockedToast.error).toHaveBeenCalledWith('Erreur : Création impossible', expect.objectContaining({ position: 'top-right' }));
  });

  it('met à jour un candidat en optimiste puis confirme la mise à jour', async () => {
    const initialCandidate: Candidate = {
      id: '3',
      firstName: 'Julie',
      lastName: 'Durand',
      email: 'julie.durand@example.com',
      position: 'Designer',
      status: 'pending',
      experience: 4,
      skills: ['UI'],
      appliedDate: '2025-01-01',
    };

    mockedCandidateService.listCandidates.mockResolvedValue({
      items: [initialCandidate],
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });
    mockedCandidateService.updateCandidate.mockResolvedValue({
      ...initialCandidate,
      firstName: 'Juliette',
    });

    const hook = await renderCandidatesHook();
    await waitFor(() => expect(hook.current().candidates).toHaveLength(1));

    await act(async () => {
      await hook.current().updateCandidate('3', { firstName: 'Juliette' });
    });

    expect(hook.current().candidates[0].firstName).toBe('Juliette');
    expect(mockedToast.success).toHaveBeenCalledWith('Candidat mis à jour ! ✅', expect.objectContaining({ position: 'top-right' }));
  });

  it('supprime un candidat localement après la suppression backend', async () => {
    const initialCandidate: Candidate = {
      id: '4',
      firstName: 'Marc',
      lastName: 'Petit',
      email: 'marc.petit@example.com',
      position: 'QA',
      status: 'pending',
      experience: 2,
      skills: ['Tests'],
      appliedDate: '2025-01-01',
    };

    mockedCandidateService.listCandidates.mockResolvedValue({
      items: [initialCandidate],
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });
    mockedCandidateService.deleteCandidate.mockResolvedValue(undefined);

    const hook = await renderCandidatesHook();
    await waitFor(() => expect(hook.current().candidates).toHaveLength(1));

    await act(async () => {
      await hook.current().deleteCandidate('4');
    });

    expect(hook.current().candidates).toEqual([]);
    expect(mockedToast.success).toHaveBeenCalledWith('Candidat supprimé ! 🗑️', expect.objectContaining({ position: 'top-right' }));
  });

  it('valide un candidat et met à jour son statut', async () => {
    const initialCandidate: Candidate = {
      id: '5',
      firstName: 'Nina',
      lastName: 'Roux',
      email: 'nina.roux@example.com',
      position: 'DevOps',
      status: 'pending',
      experience: 6,
      skills: ['Cloud'],
      appliedDate: '2025-01-01',
    };
    const validatedCandidate = { ...initialCandidate, status: 'interviewed' as const };

    mockedCandidateService.listCandidates.mockResolvedValue({
      items: [initialCandidate],
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });
    mockedCandidateService.validateCandidate.mockResolvedValue(validatedCandidate);

    const hook = await renderCandidatesHook();
    await waitFor(() => expect(hook.current().candidates).toHaveLength(1));

    let validatedResult: Candidate | undefined;
    await act(async () => {
      validatedResult = await hook.current().validateCandidate('5');
    });

    expect(validatedResult).toEqual(validatedCandidate);
    expect(hook.current().candidates[0].status).toBe('interviewed');
    expect(mockedToast.success).toHaveBeenCalledWith('Candidat validé ! ✨', expect.objectContaining({ position: 'top-right' }));
  });

  it('refuse un candidat et met à jour son statut', async () => {
    const initialCandidate: Candidate = {
      id: '7',
      firstName: 'Emma',
      lastName: 'Noel',
      email: 'emma.noel@example.com',
      position: 'Data',
      status: 'pending',
      experience: 4,
      skills: ['SQL'],
      appliedDate: '2025-01-01',
    };
    const rejectedCandidate = { ...initialCandidate, status: 'rejected' as const };

    mockedCandidateService.listCandidates.mockResolvedValue({
      items: [initialCandidate],
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });
    mockedCandidateService.rejectCandidate.mockResolvedValue(rejectedCandidate);

    const hook = await renderCandidatesHook();
    await waitFor(() => expect(hook.current().candidates).toHaveLength(1));

    let rejectedResult: Candidate | undefined;
    await act(async () => {
      rejectedResult = await hook.current().rejectCandidate('7');
    });

    expect(rejectedResult).toEqual(rejectedCandidate);
    expect(hook.current().candidates[0].status).toBe('rejected');
    expect(mockedToast.success).toHaveBeenCalledWith('Candidat refusé.', expect.objectContaining({ position: 'top-right' }));
  });

  it('retourne un candidat par son ID avec getCandidate', async () => {
    const initialCandidate: Candidate = {
      id: '6',
      firstName: 'Loïc',
      lastName: 'Dupont',
      email: 'loic.dupont@example.com',
      position: 'Backend',
      status: 'pending',
      experience: 7,
      skills: ['Node.js'],
      appliedDate: '2025-01-01',
    };

    mockedCandidateService.listCandidates.mockResolvedValue({
      items: [initialCandidate],
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });

    const hook = await renderCandidatesHook();
    await waitFor(() => expect(hook.current().candidates).toHaveLength(1));

    expect(hook.current().getCandidate('6')).toEqual(initialCandidate);
  });
});
