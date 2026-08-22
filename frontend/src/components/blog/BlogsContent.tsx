'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useBlogs } from '@/hooks/useBlogs';
import { useDebounce } from '@/hooks/useDebounce';
import { BlogCard } from '@/components/blog/BlogCard';
import { BlogCardSkeleton } from '@/components/blog/BlogCardSkeleton';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { categoryApi } from '@/lib/api';
import { Category } from '@/types';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';

export function BlogsContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || '';
  const initialSearch = searchParams.get('search') || '';
  const initialTag = searchParams.get('tag') || '';

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [categories, setCategories] = useState<Category[]>([]);
  const debouncedSearch = useDebounce(searchInput, 500);

  const { blogs, pagination, isLoading, filters, updateFilters, changePage } = useBlogs({
    search: initialSearch || undefined,
    category: initialCategory || undefined,
    tag: initialTag || undefined,
    sort: 'newest',
    limit: 12,
  });

  useEffect(() => {
    categoryApi.getCategories().then(({ data }) => setCategories(data.data || []));
  }, []);

  useEffect(() => {
    updateFilters({ search: debouncedSearch });
  }, [debouncedSearch]);

  const clearFilters = () => {
    setSearchInput('');
    updateFilters({ search: '', category: '', tag: '', sort: 'newest' });
  };

  const hasActiveFilters = filters.search || filters.category || filters.tag || filters.sort !== 'newest';

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">All Articles</h1>
        <p className="text-muted-foreground">
          {pagination ? `${pagination.total} articles` : 'Browse the latest stories'}
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search articles..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select
          value={filters.category || 'all'}
          onValueChange={(v) => updateFilters({ category: v === 'all' ? undefined : v })}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat._id} value={cat._id}>{cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.sort || 'newest'}
          onValueChange={(v) => updateFilters({ sort: v as typeof filters.sort })}
        >
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="oldest">Oldest</SelectItem>
            <SelectItem value="most_viewed">Most Viewed</SelectItem>
            <SelectItem value="most_liked">Most Liked</SelectItem>
            <SelectItem value="trending">Trending</SelectItem>
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <Button variant="ghost" size="icon" onClick={clearFilters} title="Clear filters">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Active filter badges */}
      {(filters.tag || filters.category) && (
        <div className="flex flex-wrap gap-2 mb-6">
          {filters.tag && (
            <Badge variant="secondary" className="gap-1">
              #{filters.tag}
              <button onClick={() => updateFilters({ tag: '' })} className="ml-1 hover:text-destructive">×</button>
            </Badge>
          )}
          {filters.category && (
            <Badge variant="secondary" className="gap-1">
              {categories.find((c) => c._id === filters.category)?.name || 'Category'}
              <button onClick={() => updateFilters({ category: '' })} className="ml-1 hover:text-destructive">×</button>
            </Badge>
          )}
        </div>
      )}

      {/* Blog grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 12 }).map((_, i) => <BlogCardSkeleton key={i} />)}
        </div>
      ) : blogs.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <SlidersHorizontal className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">No articles found</h3>
          <p className="text-muted-foreground mb-4">Try adjusting your filters or search terms.</p>
          <Button variant="outline" onClick={clearFilters}>Clear filters</Button>
        </motion.div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog, i) => (
              <BlogCard key={blog._id} blog={blog} index={i} />
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <Button
                variant="outline"
                onClick={() => changePage(pagination.page - 1)}
                disabled={!pagination.hasPrevPage}
              >
                Previous
              </Button>

              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                const page = Math.max(1, pagination.page - 2) + i;
                if (page > pagination.totalPages) return null;
                return (
                  <Button
                    key={page}
                    variant={page === pagination.page ? 'default' : 'outline'}
                    size="icon"
                    onClick={() => changePage(page)}
                  >
                    {page}
                  </Button>
                );
              })}

              <Button
                variant="outline"
                onClick={() => changePage(pagination.page + 1)}
                disabled={!pagination.hasNextPage}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
