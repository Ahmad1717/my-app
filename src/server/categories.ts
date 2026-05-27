import { CATEGORIES, type Category } from '@/lib/types';

export { CATEGORIES };

export function isValidCategory(value: string): value is Category {
  return (CATEGORIES as string[]).includes(value);
}
