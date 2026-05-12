import { useAuth } from '../auth/hooks/useAuth';
import { LogOut } from 'lucide-react';
import { Button } from '@/shared/ui/Button';

export const UserAvatar = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  const emailInitial = user.email.charAt(0).toUpperCase();

  const handleLogout = () => {
    if (window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      logout();
    }
  };

  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xs">
        {emailInitial}
      </div>
      <Button
        onClick={handleLogout}
        variant="ghost"
        size="sm"
        className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 p-2"
        title="Se déconnecter"
      >
        <LogOut className="w-4 h-4" />
      </Button>
    </div>
  );
};