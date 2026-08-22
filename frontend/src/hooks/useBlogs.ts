'use client';

import { useState, useEffect, useCallback } from 'react';
import { Blog, BlogFilters, PaginationMeta } from '@/types';
import { blogApi } from '@/lib/api';

export function useBlogs(initialFilters?: BlogFilters) {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<BlogFilters>(initialFilters || {});

  const fetchBlogs = useCallback(async (currentFilters: BlogFilters) => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await blogApi.getBlogs(currentFilters);
      setBlogs(data.data || []);
      if (data.pagination) setPagination(data.pagination);
    } catch {
      setError('Failed to load blogs');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBlogs(filters);
  }, [filters, fetchBlogs]);

  const updateFilters = (newFilters: Partial<BlogFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters, page: 1 }));
  };

  const changePage = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  return { blogs, pagination, isLoading, error, filters, updateFilters, changePage, refetch: () => fetchBlogs(filters) };
}
