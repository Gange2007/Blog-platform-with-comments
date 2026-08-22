'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Blog } from '@/types';
import { blogApi } from '@/lib/api';
import { BlogCard } from '@/components/blog/BlogCard';
import { BlogCardSkeleton } from '@/components/blog/BlogCardSkeleton';
import { Button } from '@/components/ui/button';
import { ArrowRight, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

export function FeaturedBlogs() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    blogApi
      .getBlogs({ limit: 6, sort: 'newest' })
      .then(({ data }) => setBlogs(data.data || []))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <section className="py-16 container mx-auto px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 text-primary font-semibold text-sm mb-1">
            <TrendingUp className="h-4 w-4" />
            Latest Articles
          </div>
          <h2 className="text-2xl md:text-3xl font-bold">Fresh from the community</h2>
        </div>
        <Button asChild variant="ghost" className="gap-1 hidden md:flex">
          <Link href="/blogs">
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => <BlogCardSkeleton key={i} />)}
        </div>
      ) : blogs.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p>No blogs published yet. Be the first to write!</p>
          <Button asChild className="mt-4">
            <Link href="/write">Start Writing</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((blog, i) => (
            <BlogCard key={blog._id} blog={blog} index={i} />
          ))}
        </div>
      )}

      <div className="mt-8 text-center md:hidden">
        <Button asChild variant="outline">
          <Link href="/blogs">View all articles</Link>
        </Button>
      </div>
    </section>
  );
}
