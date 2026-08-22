'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { bookmarkApi } from '@/lib/api';
import { Bookmark as IBookmark } from '@/types';
import { BlogCard } from '@/components/blog/BlogCard';
import { BlogCardSkeleton } from '@/components/blog/BlogCardSkeleton';
import { Button } from '@/components/ui/button';
import { Bookmark } from 'lucide-react';
import Link from 'next/link';

export default function BookmarksPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [bookmarks, setBookmarks] = useState<IBookmark[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.push('/login');
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (isAuthenticated) {
      bookmarkApi.getBookmarks({ limit: 50 })
        .then(({ data }) => setBookmarks(data.data || []))
        .finally(() => setIsLoading(false));
    }
  }, [isAuthenticated]);

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Bookmark className="h-6 w-6 text-primary" />
        <div>
          <h1 className="text-2xl font-bold">Saved Articles</h1>
          <p className="text-muted-foreground">{bookmarks.length} saved</p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => <BlogCardSkeleton key={i} />)}
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="text-center py-20">
          <Bookmark className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-semibold mb-2">No saved articles</h3>
          <p className="text-muted-foreground mb-6">Save interesting articles to read later.</p>
          <Button asChild><Link href="/blogs">Browse Articles</Link></Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookmarks.map((bookmark, i) => (
            <BlogCard key={bookmark._id} blog={bookmark.blog} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
