import { useState, useCallback } from "react";
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from "@/lib/constants";

export function usePagination() {
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [pageSize] = useState(DEFAULT_PAGE_SIZE);

  const goToPage = useCallback((newPage: number) => {
    setPage(Math.max(1, newPage));
  }, []);

  const reset = useCallback(() => {
    setPage(DEFAULT_PAGE);
  }, []);

  return {
    page,
    pageSize,
    goToPage,
    reset,
    offset: (page - 1) * pageSize,
  };
}
