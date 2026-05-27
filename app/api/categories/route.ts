import { CATEGORIES } from '@/src/server/categories';

export async function GET(): Promise<Response> {
  return Response.json({ categories: CATEGORIES });
}
