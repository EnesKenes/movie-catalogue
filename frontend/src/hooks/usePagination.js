import { useState, useCallback } from 'react';

export const usePagination = (initialPageSize = 10) => {
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [totalElements, setTotalElements] = useState(0); // <-- new

  const updatePagination = useCallback(
    (newPage, newTotalPages, newTotalElements, newPageSize = pageSize) => {
      setPage(newPage);
      setTotalPages(newTotalPages);
      setTotalElements(newTotalElements); // <-- update total elements
      setPageSize(newPageSize);
    },
    [pageSize]
  );

  const goToPage = useCallback(
    (pageNumber) => {
      setPage(Math.max(0, Math.min(pageNumber, totalPages - 1)));
    },
    [totalPages]
  );

  const nextPage = useCallback(() => {
    if (page < totalPages - 1) {
      setPage(page + 1);
    }
  }, [page, totalPages]);

  const prevPage = useCallback(() => {
    if (page > 0) {
      setPage(page - 1);
    }
  }, [page]);

  const resetPage = useCallback(() => {
    setPage(0);
  }, []);

  return {
    page,
    totalPages,
    pageSize,
    totalElements, // <-- expose it
    setPageSize,
    updatePagination,
    goToPage,
    nextPage,
    prevPage,
    resetPage
  };
};
