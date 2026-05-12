import { render, screen } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { AuthProvider } from '../hooks/useAuth';
import { LoginForm } from './LoginForm';

expect.extend(toHaveNoViolations);

describe('LoginForm accessibility', () => {
  it('should have no accessibility violations', async () => {
    const { container } = render(
      <AuthProvider>
        <LoginForm isLoading={false} onSuccess={() => {}} onCreateAccount={() => {}} />
      </AuthProvider>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should associate labels with the email and password fields', () => {
    render(
      <AuthProvider>
        <LoginForm isLoading={false} onSuccess={() => {}} onCreateAccount={() => {}} />
      </AuthProvider>,
    );

    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Mot de passe/i, { selector: 'input' })).toBeInTheDocument();
  });
});
