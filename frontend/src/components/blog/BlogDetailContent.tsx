'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Blog } from '@/types';
import { blogApi, bookmarkApi, likeApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { CommentSection } from '@/components/blog/CommentSection';
import {
  Heart, Bookmark, Eye, Clock, Calendar, Edit, Trash2, Share2,
  ArrowLeft, Globe, Link2,
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface BlogDetailContentProps {
  slug: string;
}

export function BlogDetailContent({ slug }: BlogDetailContentProps) {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    blogApi
      .getBlogBySlug(slug)
      .then(({ data }) => {
        if (data.data) {
          setBlog(data.data);
          setLikeCount(data.data.likes?.length || 0);
          if (user) {
            setLiked(data.data.likes?.includes(user._id) || false);
            setBookmarked(data.data.bookmarks?.includes(user._id) || false);
          }
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setIsLoading(false));
  }, [slug, user]);

  const handleLike = async () => {
    if (!isAuthenticated) { toast.error('Please login to like'); return; }
    try {
      await likeApi.toggleBlogLike(blog!._id);
      setLiked(!liked);
      setLikeCount(liked ? likeCount - 1 : likeCount + 1);
    } catch { toast.error('Failed to toggle like'); }
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) { toast.error('Please login to bookmark'); return; }
    try {
      await bookmarkApi.toggleBookmark(blog!._id);
      setBookmarked(!bookmarked);
      toast.success(bookmarked ? 'Bookmark removed' : 'Blog saved!');
    } catch { toast.error('Failed to toggle bookmark'); }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this blog post?')) return;
    try {
      await blogApi.deleteBlog(blog!._id);
      toast.success('Blog deleted');
      router.push('/blogs');
    } catch { toast.error('Failed to delete'); }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    } catch { toast.error('Failed to copy link'); }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-10 max-w-3xl">
        <Skeleton className="h-8 w-3/4 mb-4" />
        <Skeleton className="h-64 w-full mb-6" />
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-4 w-full" />)}
        </div>
      </div>
    );
  }

  if (notFound || !blog) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-4xl font-bold mb-4">Article not found</h1>
        <p className="text-muted-foreground mb-6">The article you are looking for does not exist or has been removed.</p>
        <Button asChild>
          <Link href="/blogs"><ArrowLeft className="mr-2 h-4 w-4" />Browse Articles</Link>
        </Button>
      </div>
    );
  }

  const isOwner = user?._id === blog.author._id;
  const isAdmin = user?.role === 'admin';

  return (
    <article className="container mx-auto px-4 py-10 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Back */}
        <Button variant="ghost" size="sm" asChild className="mb-6 -ml-2">
          <Link href="/blogs"><ArrowLeft className="mr-1 h-4 w-4" />Back to blogs</Link>
        </Button>

        {/* Category */}
        {blog.category && (
          <Link href={`/blogs?category=${blog.category._id}`}>
            <Badge
              variant="secondary"
              className="mb-4"
              style={{ color: blog.category.color, borderColor: blog.category.color }}
            >
              {blog.category.name}
            </Badge>
          </Link>
        )}

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-extrabold leading-tight mb-4">{blog.title}</h1>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6">
          <span className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {format(new Date(blog.publishedAt || blog.createdAt), 'MMM d, yyyy')}
          </span>
          {blog.readTime && (
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {blog.readTime} min read
            </span>
          )}
          <span className="flex items-center gap-1">
            <Eye className="h-3.5 w-3.5" />
            {blog.views} views
          </span>
        </div>

        {/* Author */}
        <div className="flex items-start justify-between gap-4 mb-8">
          <Link href={`/profile/${blog.author._id}`} className="flex items-center gap-3">
            <Avatar className="h-11 w-11">
              <AvatarImage src={blog.author.profileImage} />
              <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                {blog.author.name?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-sm hover:text-primary transition-colors">{blog.author.name}</p>
              {blog.author.bio && (
                <p className="text-xs text-muted-foreground line-clamp-1 max-w-xs">{blog.author.bio}</p>
              )}
            </div>
          </Link>

          {(isOwner || isAdmin) && (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" asChild title="Edit">
                <Link href={`/write/edit/${blog._id}`}><Edit className="h-4 w-4" /></Link>
              </Button>
              <Button variant="ghost" size="icon" onClick={handleDelete} title="Delete" className="text-destructive hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        {/* Cover image */}
        <div className="relative h-[350px] md:h-[450px] rounded-xl overflow-hidden mb-8">
            <Image
              src={blog.coverImage || '/blog-placeholder.svg'}
              alt={blog.title}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 768px) 100vw, 768px"
            />
        </div>

        {/* Content */}
        <div
          className="prose prose-sm sm:prose-base dark:prose-invert max-w-none mb-8"
          dangerouslySetInnerHTML={{ __html: blog.content }}
        />

        {/* Tags */}
        {blog.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {blog.tags.map((tag) => (
              <Link key={tag} href={`/blogs?tag=${tag}`}>
                <Badge variant="outline" className="text-xs cursor-pointer hover:bg-accent">
                  #{tag}
                </Badge>
              </Link>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between py-4 border-y mb-10">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              className={`gap-2 ${liked ? 'text-red-500 hover:text-red-500' : ''}`}
              onClick={handleLike}
            >
              <Heart className={`h-4 w-4 ${liked ? 'fill-current' : ''}`} />
              {likeCount > 0 && likeCount}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={`gap-2 ${bookmarked ? 'text-primary' : ''}`}
              onClick={handleBookmark}
            >
              <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-current' : ''}`} />
              {bookmarked ? 'Saved' : 'Save'}
            </Button>
          </div>
          <Button variant="ghost" size="sm" className="gap-2" onClick={handleShare}>
            <Share2 className="h-4 w-4" />
            Share
          </Button>
        </div>

        {/* Author bio card */}
        <div className="bg-muted/50 rounded-xl p-6 mb-10">
          <h3 className="font-bold mb-3">About the author</h3>
          <Link href={`/profile/${blog.author._id}`} className="flex items-center gap-4">
            <Avatar className="h-14 w-14">
              <AvatarImage src={blog.author.profileImage} />
              <AvatarFallback className="bg-primary text-primary-foreground text-lg font-semibold">
                {blog.author.name?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold hover:text-primary transition-colors">{blog.author.name}</p>
              {blog.author.bio && <p className="text-sm text-muted-foreground mt-1">{blog.author.bio}</p>}
              <div className="flex items-center gap-3 mt-2">
                {blog.author.social?.github && (
                  <a href={blog.author.social.github} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground text-xs">
                    GitHub
                  </a>
                )}
                {blog.author.social?.linkedin && (
                  <a href={blog.author.social.linkedin} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground text-xs">
                    LinkedIn
                  </a>
                )}
                {blog.author.social?.website && (
                  <a href={blog.author.social.website} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground">
                    <Globe className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          </Link>
        </div>

        <Separator className="mb-10" />

        {/* Comments */}
        <CommentSection blogId={blog._id} />
      </motion.div>
    </article>
  );
}
