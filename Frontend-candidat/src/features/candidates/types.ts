export interface Candidate {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  position: string;
  status: 'pending' | 'interviewed' | 'hired' | 'rejected';
  experience: number;
  skills: string[];
  appliedDate: string;
  notes?: string;
}