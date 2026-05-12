/**
 * Utility function to combine class names
 * Merges multiple class name strings while handling falsy values
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes
    .filter(Boolean)
    .join(' ')
    .trim();
}
