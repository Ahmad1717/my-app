'use client';

import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
}

export function Pagination({ currentPage, totalPages }: PaginationProps) {
  const router = useRouter();
  const pathname = usePathname();

  if (totalPages <= 1) return null;

  const goTo = (page: number) => {
    const target = page > 1 ? `${pathname}?page=${page}` : pathname;
    router.push(target);
  };

  return (
    <nav
      aria-label="Pagination"
      className="mt-4 flex items-center justify-between gap-4"
    >
      <Button
        variant="secondary"
        size="sm"
        onClick={() => goTo(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="Previous page"
      >
        ← Previous
      </Button>
      <span className="text-sm text-gray-600" aria-live="polite">
        Page {currentPage} of {totalPages}
      </span>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => goTo(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="Next page"
      >
        Next →
      </Button>
    </nav>
  );
}
