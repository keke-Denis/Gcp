import { useState, useCallback, useEffect } from 'react';
import { toast } from 'react-toastify';
import type { Candidate } from '../types';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { candidateService } from '../services/candidateService';

export const useCandidates = () => {
  const { isAuthenticated } = useAuth();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCandidates = useCallback(async (
    page: number = 1,
    limit: number = 10,
    statut?: string,
    search?: string
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await candidateService.listCandidates(page, limit, statut, search);
      setCandidates(response.items);
      setPagination(response.pagination);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors du chargement des candidats';
      setError(errorMessage);
      toast.error(errorMessage, { position: 'top-right', autoClose: 3000 });
      setCandidates([]);
      setPagination({ page: 1, limit, total: 0, totalPages: 1 });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCandidates();
  }, [fetchCandidates, isAuthenticated]);

  const createCandidate = useCallback(
    async (candidateData: Omit<Candidate, 'id' | 'appliedDate' | 'status'>) => {
      setIsLoading(true);
      try {
        const newCandidate = await candidateService.createCandidate(candidateData);
        setCandidates((prev) => [...prev, newCandidate]);
        toast.success('Candidat créé avec succès ! 🎉', { position: 'top-right', autoClose: 2000 });
        return newCandidate;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la création';
        toast.error(`Erreur : ${errorMessage}`, { position: 'top-right', autoClose: 3000 });
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const updateCandidate = useCallback(async (id: string, updates: Partial<Candidate>) => {
    // Mise à jour optimiste - mettre à jour l'état local immédiatement
    setCandidates((prev) =>
      prev.map((candidate) =>
        candidate.id === id ? { ...candidate, ...updates } : candidate
      )
    );
    
    setIsLoading(true);
    try {
      await candidateService.updateCandidate(id, updates);
      toast.success('Candidat mis à jour ! ✅', { position: 'top-right', autoClose: 2000 });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la mise à jour';
      toast.error(`Erreur : ${errorMessage}`, { position: 'top-right', autoClose: 3000 });
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteCandidate = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      await candidateService.deleteCandidate(id);
      setCandidates((prev) => prev.filter((candidate) => candidate.id !== id));
      toast.success('Candidat supprimé ! 🗑️', { position: 'top-right', autoClose: 2000 });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la suppression';
      toast.error(`Erreur : ${errorMessage}`, { position: 'top-right', autoClose: 3000 });
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const validateCandidate = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      const validated = await candidateService.validateCandidate(id);
      setCandidates((prev) =>
        prev.map((candidate) => (candidate.id === id ? validated : candidate))
      );
      toast.success('Candidat validé ! ✨', { position: 'top-right', autoClose: 2000 });
      return validated;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la validation';
      toast.error(`Erreur : ${errorMessage}`, { position: 'top-right', autoClose: 3000 });
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const rejectCandidate = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      const rejected = await candidateService.rejectCandidate(id);
      setCandidates((prev) =>
        prev.map((candidate) => (candidate.id === id ? rejected : candidate))
      );
      toast.success('Candidat refusé.', { position: 'top-right', autoClose: 2000 });
      return rejected;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors du refus';
      toast.error(`Erreur : ${errorMessage}`, { position: 'top-right', autoClose: 3000 });
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getCandidate = useCallback((id: string) => {
    return candidates.find((candidate) => candidate.id === id);
  }, [candidates]);

  return {
    candidates,
    pagination,
    isLoading,
    error,
    createCandidate,
    updateCandidate,
    deleteCandidate,
    validateCandidate,
    rejectCandidate,
    getCandidate,
    fetchCandidates,
  };
};
