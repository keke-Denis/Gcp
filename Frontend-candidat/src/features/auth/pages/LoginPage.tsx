import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { LoginForm } from '../components/LoginForm';
import { RegisterForm } from '../components/RegisterForm';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/Card';
import { LogOut, User } from 'lucide-react';

export const LoginPage = () => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const { isLoading, user, logout } = useAuth();

  if (user) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Card className="bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-purple-600/20 rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-purple-300" />
                </div>
              </div>
              <CardTitle className="text-white text-2xl">Welcome back!</CardTitle>
              <CardDescription className="text-purple-200">
                You are successfully logged in
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-white/5 rounded-lg p-4 space-y-3">
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide">User Information</p>
                  <h3 className="text-xl font-semibold text-white mt-1">
                    {user.firstName} {user.lastName}
                  </h3>
                </div>
                <div className="bg-white/10 rounded p-3">
                  <p className="text-xs text-gray-400 mb-1">Email / Login</p>
                  <p className="text-sm font-mono text-purple-200 break-all">{user.email}</p>
                </div>
                {user.company && (
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Company</p>
                    <p className="text-sm text-purple-200">{user.company}</p>
                  </div>
                )}
                <div className="text-xs text-gray-400 pt-2">
                  <p>User ID: {user.id}</p>
                </div>
              </div>

              <Button
                onClick={() => {
                  logout();
                }}
                className="w-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </Button>
            </CardContent>
          </Card>

          <div className="text-center mt-6 text-xs text-purple-300">
            <p>🔒 Secure session • Encrypted data</p>
            <p className="mt-1">© 2025 Candidate Manager - All rights reserved</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Formulaire d'authentification */}
        <Card className="bg-white border border-gray-200 shadow-lg">
          <CardHeader>
            <CardTitle className="text-gray-900 text-2xl text-center">
              Bienvenue
            </CardTitle>
            <CardDescription className="text-gray-600 text-center mt-2">
              {activeTab === 'login'
                ? 'Connectez-vous avec votre email et mot de passe.'
                : 'Créez votre compte et complétez vos informations.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {activeTab === 'login' ? (
              <LoginForm 
                isLoading={isLoading} 
                onSuccess={() => {}} 
                onCreateAccount={() => setActiveTab('register')}
              />
            ) : (
              <RegisterForm 
                isLoading={isLoading} 
                onSuccess={() => {}}
                onBackToLogin={() => setActiveTab('login')}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};