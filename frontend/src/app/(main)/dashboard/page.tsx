'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import { blogApi } from '@/lib/api';
import { DashboardStats, Blog } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  FileText, Eye, Heart, Bookmark, PenSquare, TrendingUp,
  BarChart3, Clock, CheckCircle2, Edit, ExternalLink,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [drafts, setDrafts] = useState<Blog[]>([]);
  const [draftToDelete, setDraftToDelete] = useState<Blog | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (isAuthenticated) {
      Promise.all([
        blogApi.getDashboardStats(),
        blogApi.getUserBlogs(user?._id || '', { status: 'draft', limit: 20 }),
      ])
        .then(([statsResponse, draftsResponse]) => {
          setStats(statsResponse.data.data || null);
          setDrafts(draftsResponse.data.data || []);
        })
        .catch(() => {})
        .finally(() => setIsLoading(false));
    }
  }, [isAuthenticated, user?._id]);

  const deleteDraft = async () => {
    if (!draftToDelete) return;
    setIsDeleting(true);
    try {
      await blogApi.deleteBlog(draftToDelete._id);
      setDrafts((current) => current.filter((draft) => draft._id !== draftToDelete._id));
      setStats((current) => current ? {
        ...current,
        totalBlogs: Math.max(0, current.totalBlogs - 1),
        draftBlogs: Math.max(0, current.draftBlogs - 1),
      } : current);
      setDraftToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="container mx-auto px-4 py-10 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const statCards = [
    { label: 'Total Blogs', value: stats?.totalBlogs || 0, icon: FileText, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Published', value: stats?.publishedBlogs || 0, icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10' },
    { label: 'Total Views', value: stats?.totalViews || 0, icon: Eye, color: 'text-violet-500', bg: 'bg-violet-500/10' },
    { label: 'Total Likes', value: stats?.totalLikes || 0, icon: Heart, color: 'text-red-500', bg: 'bg-red-500/10' },
  ];

  return (
    <div className="container mx-auto px-4 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user?.name}!</p>
        </div>
        <Button asChild className="gap-2">
          <Link href="/write">
            <PenSquare className="h-4 w-4" />
            Write New Blog
          </Link>
        </Button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="border-border/50">
              <CardContent className="p-5">
                <div className={`inline-flex p-2 rounded-lg ${card.bg} mb-3`}>
                  <card.icon className={`h-5 w-5 ${card.color}`} />
                </div>
                <p className="text-2xl font-bold">{card.value.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">{card.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="mb-8">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Drafts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {drafts.length ? drafts.map((draft) => (
            <div key={draft._id} className="flex flex-col sm:flex-row gap-4 p-3 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors">
              <Image
                src={draft.coverImage || '/blog-placeholder.svg'}
                alt=""
                width={144}
                height={80}
                className="w-full sm:w-36 h-20 rounded-md object-cover"
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium line-clamp-1">{draft.title}</p>
                <p className="text-sm text-muted-foreground line-clamp-1 mt-1">{draft.excerpt || 'No description yet.'}</p>
                <p className="text-xs text-muted-foreground mt-2">Updated {formatDistanceToNow(new Date(draft.updatedAt), { addSuffix: true })}</p>
              </div>
              <div className="flex items-center gap-2 self-start sm:self-center">
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/write/edit/${draft._id}`}><Edit className="h-3.5 w-3.5 mr-1.5" />Edit</Link>
                </Button>
                <Button variant="destructive" size="sm" onClick={() => setDraftToDelete(draft)}>Delete</Button>
              </div>
            </div>
          )) : <p className="text-sm text-muted-foreground py-3">No drafts yet.</p>}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Recent blogs */}
        <div className="md:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-semibold">Recent Blogs</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href={`/profile/${user?._id}`}>View all</Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {stats?.recentBlogs?.length ? (
                stats.recentBlogs.map((blog) => (
                  <div key={blog._id} className="flex items-start justify-between gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm line-clamp-1">{blog.title}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Eye className="h-3 w-3" />{blog.views || 0}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Heart className="h-3 w-3" />{(blog.likes as string[] | undefined)?.length || 0}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {formatDistanceToNow(new Date(blog.createdAt!), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge variant={blog.isPublished ? 'default' : 'secondary'} className="text-xs">
                        {blog.isPublished ? 'Published' : 'Draft'}
                      </Badge>
                      <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                        <Link href={`/write/edit/${blog._id}`} aria-label="Edit blog">
                          <Edit className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                      {blog.isPublished && blog.slug && (
                        <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                          <Link href={`/blogs/${blog.slug}`} aria-label="View blog">
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-10 w-10 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">You haven&apos;t written any blogs yet.</p>
                  <Button asChild size="sm" className="mt-3">
                    <Link href="/write">Write your first blog</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick stats */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-primary" />
                Quick Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Drafts</span>
                <span className="font-medium">{stats?.draftBlogs || 0}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Followers</span>
                <span className="font-medium">{user?.followers?.length || 0}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Following</span>
                <span className="font-medium">{user?.following?.length || 0}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Quick Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { href: '/write', label: 'New Blog', icon: PenSquare },
                { href: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
                { href: '/notifications', label: 'Notifications', icon: TrendingUp },
                { href: '/settings', label: 'Settings', icon: BarChart3 },
                ...(user?.role === 'admin' ? [{ href: '/admin', label: 'Admin Panel', icon: BarChart3 }] : []),
              ].map((item) => (
                <Button key={item.href} variant="ghost" size="sm" asChild className="w-full justify-start gap-2">
                  <Link href={item.href}>
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={!!draftToDelete} onOpenChange={(open) => !open && setDraftToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete draft?</DialogTitle>
            <DialogDescription>Are you sure you want to delete this draft?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDraftToDelete(null)} disabled={isDeleting}>Cancel</Button>
            <Button variant="destructive" onClick={() => void deleteDraft()} disabled={isDeleting}>
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
