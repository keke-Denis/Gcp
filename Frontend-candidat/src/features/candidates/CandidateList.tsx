import { useEffect, useState } from 'react';
import { useCandidates } from './hooks/useCandidates';
import type { Candidate } from './types';
import { CandidateForm } from './CandidateForm';
import { UserAvatar } from './UserAvatar';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import {
  Plus,
  Edit,
  Trash2,
  Users,
  CheckCircle2,
  XCircle,
  Search,
  Filter,
  CalendarDays,
  Briefcase,
  Mail,
  Phone,
  Sparkles,
  ClipboardList,
  ArrowRight,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const CANDIDATES_PER_PAGE = 10;

const STATUS_CONFIG = {
  pending: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    label: 'En attente',
    dot: 'bg-amber-500',
  },
  interviewed: {
    bg: 'bg-sky-50',
    text: 'text-sky-700',
    border: 'border-sky-200',
    label: 'Entretien validé',
    dot: 'bg-sky-500',
  },
  hired: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    label: 'Recruté',
    dot: 'bg-emerald-500',
  },
  rejected: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    label: 'Refusé',
    dot: 'bg-rose-500',
  },
} as const;

export const CandidateList = () => {
  const { candidates, pagination, fetchCandidates, updateCandidate, deleteCandidate } = useCandidates();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);
  const [activePage, setActivePage] = useState<'dashboard' | 'liste' | 'validation'>('dashboard');
  const [currentListPage, setCurrentListPage] = useState(1);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    candidateId?: string;
    action?: 'validate' | 'reject';
  }>({ isOpen: false });


  const backendStatus = statusFilter === 'all'
    ? undefined
    : statusFilter === 'interviewed' || statusFilter === 'hired'
      ? 'valide'
      : 'non_valide';

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentListPage(1);
  }, [searchTerm, statusFilter]);

  useEffect(() => {
    fetchCandidates(currentListPage, CANDIDATES_PER_PAGE, backendStatus, searchTerm || undefined);
  }, [fetchCandidates, currentListPage, backendStatus, searchTerm]);

  const pendingCandidates = candidates.filter(c => c.status === 'pending');
  const validatedCandidates = candidates.filter(c => c.status === 'hired' || c.status === 'interviewed');
  const rejectedCandidates = candidates.filter(c => c.status === 'rejected');
  const recentCandidates = [...candidates]
    .sort((a, b) => new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime())
    .slice(0, 3);
  const validationCandidates = [...candidates].sort((a, b) => {
    if (a.status === 'pending' && b.status !== 'pending') return -1;
    if (a.status !== 'pending' && b.status === 'pending') return 1;
    return new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime();
  });

  const stats = {
    total: pagination.total,
    pending: pendingCandidates.length,
    validated: validatedCandidates.length,
    nonValidated: rejectedCandidates.length,
  };

  const totalListPages = Math.max(1, pagination.totalPages);
  const paginatedCandidates = candidates;
  const pageStart = candidates.length === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const pageEnd = candidates.length === 0 ? 0 : pageStart + candidates.length - 1;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentListPage(prev => Math.min(prev, totalListPages));
  }, [totalListPages]);

  const handleEdit = (candidate: Candidate) => {
    setEditingCandidate(candidate);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce candidat ?')) {
      try {
        await deleteCandidate(id);
      } catch {
        alert('Erreur lors de la suppression');
      }
    }
  };

  const handleFormSuccess = () => {
    setEditingCandidate(null);
    setShowForm(false);
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

  const getCandidateInitials = (candidate: Candidate) =>
    `${candidate.firstName.charAt(0)}${candidate.lastName.charAt(0)}`.toUpperCase();

  const getStatusBadge = (status: string) => {
    const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending;

    return (
      <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${config.bg} ${config.text} border ${config.border}`}>
        <span className={`h-2 w-2 rounded-full ${config.dot}`} />
        {config.label}
      </span>
    );
  };

  const renderDashboard = () => (
    <div className="space-y-8">
      <Card className="overflow-hidden border border-slate-200 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_transparent_30%),linear-gradient(135deg,#0f172a_0%,#1e293b_45%,#0f766e_100%)] text-white shadow-xl">
        <CardContent className="p-8 pt-8 md:p-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-sm text-slate-100 backdrop-blur">
                <Sparkles className="h-4 w-4" />
                Pipeline candidats
              </div>
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
                Suivez vos talents avec une vue claire, rapide et élégante.
              </h2>
              <p className="mt-3 max-w-xl text-sm text-slate-200 md:text-base">
                Centralisez les candidatures, filtrez en un instant et passez de l’analyse à l’action sans friction.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-200">Total</p>
                <p className="mt-2 text-3xl font-bold">{stats.total}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-200">En attente</p>
                <p className="mt-2 text-3xl font-bold">{stats.pending}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur col-span-2 sm:col-span-1">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-200">Validés</p>
                <p className="mt-2 text-3xl font-bold">{stats.validated}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        <Card className="border border-slate-200 bg-white shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-5">
            <div>
              <p className="mt-1 text-sm text-slate-500">Un aperçu rapide des profils récemment ajoutés.</p>
            </div>
            <Button
              onClick={() => setActivePage('liste')}
              variant="outline"
              className="border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              Voir la liste
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            {recentCandidates.map(candidate => (
              <div
                key={candidate.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-sm font-bold text-white shadow-md">
                    {getCandidateInitials(candidate)}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">
                      {candidate.firstName} {candidate.lastName}
                    </p>
                    <p className="text-sm text-slate-500">{candidate.position}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {getStatusBadge(candidate.status)}
                  <span className="text-xs font-medium text-slate-500">
                    {formatDate(candidate.appliedDate)}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border border-slate-200 bg-white shadow-sm">
          <CardHeader className="border-b border-slate-100 pb-5">
            <CardTitle className="text-xl text-slate-900">Répartition</CardTitle>
            <p className="mt-1 text-sm text-slate-500">État instantané des décisions prises.</p>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            {[
              { label: 'En attente', value: stats.pending, total: stats.total || 1, color: 'bg-amber-500' },
              { label: 'Validés', value: stats.validated, total: stats.total || 1, color: 'bg-emerald-500' },
              { label: 'Refusés', value: stats.nonValidated, total: stats.total || 1, color: 'bg-rose-500' },
            ].map(item => (
              <div key={item.label} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{item.label}</span>
                  <span className="text-slate-500">{item.value}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${(item.value / item.total) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderList = () => (
    <div className="space-y-6">
      <Card className="overflow-hidden border border-slate-200 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_transparent_30%),linear-gradient(135deg,#0f172a_0%,#1e293b_45%,#0f766e_100%)] text-white shadow-xl">
        <CardContent className="p-8 pt-8 md:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-sm text-slate-100 backdrop-blur">
                <ClipboardList className="h-4 w-4" />
                Liste des candidats
              </div>
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
                Une table claire pour rechercher, suivre et agir rapidement.
              </h2>
              <p className="mt-3 max-w-xl text-sm text-slate-200 md:text-base">
                Filtrez par statut, recherchez un profil en quelques secondes et ajoutez ou supprimez des candidats facilement.
              </p>
            </div>
            <Button
              onClick={() => {
                setEditingCandidate(null);
                setShowForm(true);
              }}
              className="h-12 rounded-xl border border-white/15 bg-white/10 px-5 text-white backdrop-blur hover:bg-white/20"
            >
              <Plus className="mr-2 h-4 w-4" />
              Ajouter un candidat
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card className="border border-slate-200 bg-white shadow-sm">
          <CardContent className="p-5 pt-5">
            <p className="text-sm text-slate-500">Total</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{stats.total}</p>
          </CardContent>
        </Card>
        <Card className="border border-amber-200 bg-amber-50 shadow-sm">
          <CardContent className="p-5 pt-5">
            <p className="text-sm text-amber-700">En attente</p>
            <p className="mt-2 text-3xl font-bold text-amber-900">{stats.pending}</p>
          </CardContent>
        </Card>
        <Card className="border border-emerald-200 bg-emerald-50 shadow-sm">
          <CardContent className="p-5 pt-5">
            <p className="text-sm text-emerald-700">Validés</p>
            <p className="mt-2 text-3xl font-bold text-emerald-900">{stats.validated}</p>
          </CardContent>
        </Card>
        <Card className="border border-rose-200 bg-rose-50 shadow-sm">
          <CardContent className="p-5 pt-5">
            <p className="text-sm text-rose-700">Refusés</p>
            <p className="mt-2 text-3xl font-bold text-rose-900">{stats.nonValidated}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border border-slate-200 bg-white shadow-sm">
        <CardHeader className="border-b border-slate-100 pb-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <CardTitle className="text-xl text-slate-900">Table des candidatures</CardTitle>
              <p className="mt-1 text-sm text-slate-500">
                {pagination.total} profil{pagination.total > 1 ? 's' : ''} affiché{pagination.total > 1 ? 's' : ''}
              </p>
            </div>
            <div className="flex flex-col gap-3 md:flex-row">
              <div className="relative min-w-[280px]">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="Rechercher nom, poste, email, compétence..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-11 rounded-xl border-slate-200 pl-11 focus:ring-slate-900"
                />
              </div>
              <div className="relative min-w-[220px]">
                <Filter className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm font-medium text-slate-700 outline-none transition focus:ring-2 focus:ring-slate-900"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="pending">En attente</option>
                  <option value="interviewed">Entretien validé</option>
                  <option value="hired">Recruté</option>
                  <option value="rejected">Refusé</option>
                </select>
              </div>
            </div>
          </div>
          {candidates.length > 0 && (
            <p className="mt-4 text-sm text-slate-500">
              Affichage de {pageStart} a {pageEnd} sur {pagination.total} candidat{pagination.total > 1 ? 's' : ''}.
            </p>
          )}
        </CardHeader>
        <CardContent className="p-0">
          {candidates.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <Users className="mb-4 h-14 w-14 text-slate-300" />
              <h3 className="text-lg font-semibold text-slate-900">Aucun candidat trouvé</h3>
              <p className="mt-2 max-w-md text-sm text-slate-500">
                Essayez un autre terme de recherche ou changez le filtre de statut.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-[0.2em] text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Candidat</th>
                    <th className="px-6 py-4 font-semibold">Poste</th>
                    <th className="px-6 py-4 font-semibold">Expérience</th>
                    <th className="px-6 py-4 font-semibold">Date</th>
                    <th className="px-6 py-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedCandidates.map(candidate => (
                    <tr key={candidate.id} className="transition hover:bg-slate-50/80">
                      <td className="px-6 py-5">
                        <div className="flex items-start gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-sm font-bold text-white shadow-md">
                            {getCandidateInitials(candidate)}
                          </div>
                          <div className="space-y-2">
                            <div>
                              <p className="font-semibold text-slate-900">
                                {candidate.firstName} {candidate.lastName}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                                <span className="inline-flex items-center gap-1.5">
                                  <Mail className="h-3.5 w-3.5" />
                                  {candidate.email}
                                </span>
                                {candidate.phone && (
                                  <span className="inline-flex items-center gap-1.5">
                                    <Phone className="h-3.5 w-3.5" />
                                    {candidate.phone}
                                  </span>
                                )}
                              </div>
                            </div>
                            {candidate.skills.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {candidate.skills.slice(0, 3).map(skill => (
                                  <span
                                    key={skill}
                                    className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
                                  >
                                    {skill}
                                  </span>
                                ))}
                                {candidate.skills.length > 3 && (
                                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                                    +{candidate.skills.length - 3}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                          <Briefcase className="h-4 w-4 text-slate-400" />
                          {candidate.position}
                        </div>
                      </td>
                      <td className="px-6 py-5 text-sm font-medium text-slate-700">
                        {candidate.experience} ans
                      </td>
                      <td className="px-6 py-5">
                        <div className="inline-flex items-center gap-2 text-sm text-slate-500">
                          <CalendarDays className="h-4 w-4" />
                          {formatDate(candidate.appliedDate)}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex justify-end gap-2">
                          <Button
                            onClick={() => handleEdit(candidate)}
                            variant="outline"
                            size="sm"
                            className="border-slate-200 text-slate-700 hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-700"
                            title="Modifier"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            onClick={() => handleDelete(candidate.id)}
                            variant="outline"
                            size="sm"
                            className="border-rose-200 text-rose-700 hover:bg-rose-50"
                            title="Supprimer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
        {pagination.total > pagination.limit && (
          <div className="flex flex-col gap-4 border-t border-slate-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              Page {currentListPage} sur {totalListPages}
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCurrentListPage(prev => Math.max(prev - 1, 1))}
                disabled={currentListPage === 1}
                className="border-slate-200 text-slate-700"
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Prec
              </Button>
              {Array.from({ length: totalListPages }, (_, index) => index + 1).map(page => (
                <Button
                  key={page}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentListPage(page)}
                  className={
                    page === currentListPage
                      ? 'border-slate-900 bg-slate-900 text-white hover:bg-slate-800'
                      : 'border-slate-200 text-slate-700'
                  }
                >
                  {page}
                </Button>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCurrentListPage(prev => Math.min(prev + 1, totalListPages))}
                disabled={currentListPage === totalListPages}
                className="border-slate-200 text-slate-700"
              >
                Suiv
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );

  const renderValidation = () => (
    <div className="space-y-4">
      {validationCandidates.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="text-center py-16">
            <Users className="w-20 h-20 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucun candidat</h3>
            <p className="text-gray-500">Ajoutez un candidat pour commencer la validation.</p>
          </CardContent>
        </Card>
      ) : (
        validationCandidates.map((candidate) => (
          <Card key={candidate.id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm">
                    {candidate.firstName.charAt(0)}{candidate.lastName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {candidate.firstName} {candidate.lastName}
                    </h3>
                    <p className="text-gray-600 text-sm">{candidate.position}</p>
                    <p className="text-gray-400 text-xs mt-1">{candidate.email}</p>
                    <div className="mt-3">
                      {getStatusBadge(candidate.status)}
                    </div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={() => setConfirmDialog({ isOpen: true, candidateId: candidate.id, action: 'validate' })}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Valider
                  </Button>
                  <Button
                    onClick={() => setConfirmDialog({ isOpen: true, candidateId: candidate.id, action: 'reject' })}
                    variant="outline"
                    className="border-rose-200 text-rose-700 hover:bg-rose-50 hover:border-rose-300"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Rejeter
                  </Button>
                </div>
              </div>
              {candidate.notes && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 italic">📝 {candidate.notes}</p>
                </div>
              )}
              {candidate.skills && candidate.skills.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {candidate.skills.map((skill, idx) => (
                    <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-lg">
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Navigation Bar */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <span className="font-semibold text-gray-900">RecruitHub</span>
            </div>

            {/* Navigation Links - Positioned to the far right */}
            <div className="flex items-center gap-6 ml-auto">
              <button
                onClick={() => setActivePage('dashboard')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  activePage === 'dashboard'
                    ? 'bg-purple-50 text-purple-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                Tableau de bord
              </button>
              <button
                onClick={() => setActivePage('liste')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  activePage === 'liste'
                    ? 'bg-purple-50 text-purple-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                Liste
              </button>
              <button
                onClick={() => setActivePage('validation')}
                className={`px-4 py-2 rounded-lg font-medium transition-all relative ${
                  activePage === 'validation'
                    ? 'bg-purple-50 text-purple-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                Validation
                {pendingCandidates.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-xs rounded-full flex items-center justify-center">
                    {pendingCandidates.length}
                  </span>
                )}
              </button>
            </div>

            {/* User Avatar */}
            <UserAvatar />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {activePage === 'dashboard' ? 'Tableau de bord' : activePage === 'liste' ? 'Liste des candidats' : 'Validation des candidats'}
          </h1>
          <p className="text-gray-500">
            {activePage === 'dashboard' 
              ? 'Gérez et suivez tous vos candidats en un seul endroit'
              : activePage === 'liste'
              ? 'Consultez et gérez la liste complète des candidats'
              : 'Approuvez ou rejetez les candidatures en attente'}
          </p>
        </div>

        {/* Content */}
        {activePage === 'dashboard' ? renderDashboard() : activePage === 'liste' ? renderList() : renderValidation()}
      </div>
      {/* Modal Form */}
      {showForm && (
        <CandidateForm
          candidate={editingCandidate || undefined}
          onClose={() => {
            setShowForm(false);
            setEditingCandidate(null);
          }}
          onSuccess={handleFormSuccess}
        />
      )}

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.action === 'validate' ? 'Valider le candidat' : 'Refuser le candidat'}
        message={
          confirmDialog.action === 'validate'
            ? 'Êtes-vous sûr de vouloir valider ce candidat ?'
            : 'Êtes-vous sûr de vouloir refuser ce candidat ?'
        }
        confirmText={confirmDialog.action === 'validate' ? 'Valider' : 'Refuser'}
        variant={confirmDialog.action === 'validate' ? 'success' : 'danger'}
        onConfirm={async () => {
          if (confirmDialog.candidateId) {
            const newStatus = confirmDialog.action === 'validate' ? 'interviewed' : 'rejected';
            await updateCandidate(confirmDialog.candidateId, { status: newStatus });
            setConfirmDialog({ isOpen: false });
          }
        }}
        onCancel={() => setConfirmDialog({ isOpen: false })}
      />
    </div>
  );
};
