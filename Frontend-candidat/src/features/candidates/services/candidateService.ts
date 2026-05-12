import { api } from '@/lib/api';
import type { Candidate } from '../types';

export interface BackendCandidate {
  _id?: string;
  id?: string;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  poste: string;
  annee_experience: number;
  competence: string[];
  statut?: 'pending' | 'interviewed' | 'hired' | 'rejected';
  est_supprime?: boolean;
  commentaire?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CandidateResponse {
  items: BackendCandidate[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  message: string;
  data: T;
}

interface CandidateListResult {
  items: Candidate[];
  pagination: CandidateResponse['pagination'];
}

type BackendCandidatePayload = Partial<{
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  poste: string;
  annee_experience: number;
  competence: string[];
  statut: 'pending' | 'interviewed' | 'hired' | 'rejected';
  commentaire: string;
}>;

export interface CreateCandidateInput {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  position: string;
  experience: number;
  skills: string[];
  notes?: string;
}

export interface UpdateCandidateInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  position?: string;
  experience?: number;
  skills?: string[];
  status?: 'pending' | 'interviewed' | 'hired' | 'rejected';
  notes?: string;
}

// Mapper frontend vers backend
const frontendToBackend = (candidate: CreateCandidateInput | UpdateCandidateInput): BackendCandidatePayload => {
  const mapped: BackendCandidatePayload = {};

  if ('firstName' in candidate && candidate.firstName) mapped.prenom = candidate.firstName;
  if ('lastName' in candidate && candidate.lastName) mapped.nom = candidate.lastName;
  if ('email' in candidate && candidate.email) mapped.email = candidate.email;
  if ('phone' in candidate && candidate.phone) mapped.telephone = candidate.phone;
  if ('position' in candidate && candidate.position) mapped.poste = candidate.position;
  if ('experience' in candidate && candidate.experience !== undefined) mapped.annee_experience = candidate.experience;
  if ('skills' in candidate && candidate.skills) mapped.competence = candidate.skills;
  if ('notes' in candidate && candidate.notes) mapped.commentaire = candidate.notes;
  if ('status' in candidate && candidate.status) {
    mapped.statut = candidate.status;
  }

  return mapped;
};

// Mapper backend vers frontend
const backendToFrontend = (candidate: BackendCandidate): Candidate => {
  return {
    id: candidate.id || candidate._id || '',
    firstName: candidate.prenom,
    lastName: candidate.nom,
    email: candidate.email,
    phone: candidate.telephone,
    position: candidate.poste,
    status: candidate.statut ?? 'pending',
    experience: candidate.annee_experience,
    skills: candidate.competence,
    appliedDate: candidate.createdAt ? new Date(candidate.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    notes: candidate.commentaire,
  };
};

export const candidateService = {
  // Récupérer tous les candidats avec pagination et filtres
  async listCandidates(
    page: number = 1,
    limit: number = 10,
    statut?: string,
    search?: string
  ): Promise<CandidateListResult> {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (statut) params.append('statut', statut);
    if (search) params.append('search', search);

    const response = await api.get<ApiResponse<CandidateResponse>>(`/candidates?${params.toString()}`);
    const result = response.data?.data;
    const items = result?.items ?? [];
    const pagination = result?.pagination ?? { page, limit, total: 0, totalPages: 1 };

    return {
      items: items.map(backendToFrontend),
      pagination,
    };
  },

  // Récupérer un candidat par ID
  async getCandidateById(id: string): Promise<Candidate> {
    const response = await api.get<ApiResponse<BackendCandidate>>(`/candidates/${id}`);
    return backendToFrontend(response.data?.data);
  },

  // Créer un nouveau candidat
  async createCandidate(data: CreateCandidateInput): Promise<Candidate> {
    const backendData = frontendToBackend(data);
    const response = await api.post<ApiResponse<BackendCandidate>>('/candidates', backendData);
    return backendToFrontend(response.data?.data);
  },

  // Mettre à jour un candidat
  async updateCandidate(id: string, data: UpdateCandidateInput): Promise<Candidate> {
    const backendData = frontendToBackend(data);
    const response = await api.put<ApiResponse<BackendCandidate>>(`/candidates/${id}`, backendData);
    return backendToFrontend(response.data?.data);
  },

  // Supprimer un candidat (suppression douce)
  async deleteCandidate(id: string): Promise<void> {
    await api.delete(`/candidates/${id}`);
  },

  // Valider un candidat
  async validateCandidate(id: string): Promise<Candidate> {
    const response = await api.post<ApiResponse<BackendCandidate>>(`/candidates/${id}/validate`);
    return backendToFrontend(response.data?.data);
  },

  async rejectCandidate(id: string): Promise<Candidate> {
    const response = await api.post<ApiResponse<BackendCandidate>>(`/candidates/${id}/reject`);
    return backendToFrontend(response.data?.data);
  },
};
