import { describe, it, expect } from 'vitest';
import { cn } from './utils';

describe('cn util', () => {
  it('concatène les classes non falsy', () => {
    expect(cn('btn', undefined, false, 'primary')).toBe('btn primary');
  });

  it('retourne une chaîne vide si aucune classe valide n’est fournie', () => {
    expect(cn(undefined, null, false)).toBe('');
  });

  it('supprime les espaces en début et fin', () => {
    expect(cn('  a  ', 'b')).toBe('a   b');
  });
});
