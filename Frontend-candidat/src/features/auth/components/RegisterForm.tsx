import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';
import { Label } from '@/shared/ui/Label';
import { Alert, AlertDescription } from '@/shared/ui/Alert';
import { User, Mail, Lock, Briefcase, CheckCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const registerSchema = z.object({
  firstName: z.string().min(2, 'First name required (min 2 characters)'),
  lastName: z.string().min(2, 'Last name required (min 2 characters)'),
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Minimum 8 characters')
    .regex(/[A-Z]/, 'At least one uppercase letter')
    .regex(/[0-9]/, 'At least one number')
    .regex(/[^a-zA-Z0-9]/, 'At least one special character'),
  confirmPassword: z.string(),
  company: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type RegisterFormData = z.infer<typeof registerSchema>;

interface RegisterFormProps {
  isLoading: boolean;
  onSuccess?: () => void;
  onBackToLogin?: () => void;
}

export const RegisterForm = ({ isLoading: parentLoading, onSuccess, onBackToLogin }: RegisterFormProps) => {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const { register: registerUser } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setError(null);
    setSuccess(false);
    try {
      await registerUser({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
        company: data.company,
      });
      setSuccess(true);
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    }
  };

  const isLoading = parentLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert variant="default">
          <AlertDescription className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            <span>Registration successful! Welcome!</span>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="firstName" className="text-gray-900">First Name</Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              id="firstName"
              placeholder="Bema"
              className="pl-10 bg-white border border-gray-300 text-gray-900 placeholder-gray-400"
              aria-invalid={!!errors.firstName}
              {...register('firstName')}
            />
          </div>
          {errors.firstName && <p className="text-xs text-red-500" role="alert">{errors.firstName.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="lastName" className="text-gray-900">Last Name</Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              id="lastName"
              placeholder="Wilson"
              className="pl-10 bg-white border border-gray-300 text-gray-900 placeholder-gray-400"
              aria-invalid={!!errors.lastName}
              {...register('lastName')}
            />
          </div>
          {errors.lastName && <p className="text-xs text-red-500" role="alert">{errors.lastName.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="reg-email" className="text-gray-900">Email</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            id="reg-email"
            type="email"
            placeholder="bema.wilson@company.com"
            className="pl-10 bg-white border border-gray-300 text-gray-900 placeholder-gray-400"
            aria-invalid={!!errors.email}
            {...register('email')}
          />
        </div>
        {errors.email && <p className="text-xs text-red-500" role="alert">{errors.email.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="company" className="text-gray-900">Company (optional)</Label>
        <div className="relative">
          <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            id="company"
            placeholder="Your company name"
            className="pl-10 bg-white border border-gray-300 text-gray-900 placeholder-gray-400"
            {...register('company')}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="reg-password" className="text-gray-900">Password</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            id="reg-password"
            type="password"
            placeholder="••••••••"
            className="pl-10 bg-white border border-gray-300 text-gray-900 placeholder-gray-400"
            aria-invalid={!!errors.password}
            {...register('password')}
          />
        </div>
        {errors.password && <p className="text-xs text-red-500" role="alert">{errors.password.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword" className="text-gray-900">Confirm Password</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            id="confirmPassword"
            type="password"
            placeholder="••••••••"
            className="pl-10 bg-white border border-gray-300 text-gray-900 placeholder-gray-400"
            aria-invalid={!!errors.confirmPassword}
            {...register('confirmPassword')}
          />
        </div>
        {errors.confirmPassword && <p className="text-xs text-red-500" role="alert">{errors.confirmPassword.message}</p>}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting || isLoading}
        className="w-full bg-purple-600 hover:bg-purple-700 text-white"
      >
        {isLoading ? 'Creating account...' : 'Create account'}
      </Button>

      <p className="text-sm text-center text-gray-600">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onBackToLogin}
          className="text-purple-600 font-medium hover:text-purple-700 cursor-pointer"
        >
          Sign in
        </button>
      </p>
    </form>
  );
};