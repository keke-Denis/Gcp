import { Input } from '@/shared/ui/Input';
import { Search, Filter } from 'lucide-react';

interface CandidateFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
}

export const CandidateFilters = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange
}: CandidateFiltersProps) => {
  return (
    <div className="bg-white rounded-xl shadow-lg border-0 p-6 mb-6">
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Rechercher par nom, email ou poste..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-12 h-12 text-lg border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-purple-500"
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Filter className="w-5 h-5 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="px-4 py-3 h-12 border-2 border-gray-200 rounded-xl bg-white text-gray-900 font-medium focus:border-purple-500 focus:ring-purple-500"
          >
            <option value="all">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="interviewed">Entretien</option>
            <option value="hired">Embauché</option>
            <option value="rejected">Rejeté</option>
          </select>
        </div>
      </div>
    </div>
  );
};