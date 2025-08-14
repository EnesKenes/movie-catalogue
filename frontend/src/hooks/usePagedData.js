import { useState, useEffect, useCallback } from 'react';
import { usePagination } from './usePagination';

export const usePagedData = (fetchFunction, dependencies = [], initialPageSize = 10) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // usePagination hook
  const pagination = usePagination(initialPageSize);
  const { page, pageSize, updatePagination } = pagination;

  // fetchData
  const fetchData = useCallback(async (pageNumber = page, currentPageSize = pageSize) => {
    setLoading(true);
    setError('');

    try {
      const response = await fetchFunction(pageNumber, currentPageSize);
      const items = response.content || response || [];
      const total = response.totalElements || response.totalCount || items.length;
      const calculatedTotalPages = Math.ceil(total / currentPageSize);

      setData(items);
      updatePagination(pageNumber, calculatedTotalPages, total, currentPageSize);

    } catch (err) {
      console.error('Failed to fetch data:', err);
      setError(err.message || 'Failed to load data');
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [fetchFunction, page, pageSize, updatePagination, ...dependencies]);

  // initial fetch only once
  useEffect(() => {
    fetchData(0);
  }, []);

  const refetch = useCallback(() => {
    fetchData(page);
  }, [fetchData, page]);

  const goToPage = useCallback((pageNumber) => {
    fetchData(pageNumber);
  }, [fetchData]);

  const changePageSize = useCallback((newPageSize) => {
    fetchData(0, newPageSize);
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    ...pagination,
    fetchData,
    refetch,
    goToPage,
    changePageSize
  };
};
