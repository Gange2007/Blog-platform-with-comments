'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { userApi, blogApi } from '@/lib/api';
import { User, Blog } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { BlogCard } from '@/components/blog/BlogCard';
import { BlogCardSkeleton } from '@/components/blog/BlogCardSkeleton';
import {
  Globe, UserPlus, UserMinus, Settings,
  FileText, Users, Eye, Bookmark,
} from 'lucide-react';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user: currentUser, isAuthenticated } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [blogsLoading, setBlogsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    Promise.all([
      userApi.getUserById(id),
      blogApi.getUserBlogs(id, { limit: 20, status: 'published' }),
    ])
      .then(([userRes, blogsRes]) => {
        const profileData = userRes.data.data;
        setProfile(profileData || null);
        setBlogs(blogsRes.data.data || []);
        if (currentUser && profileData) {
          setIsFollowing(
            profileData.followers.some((f) =>
              (typeof f === 'string' ? f : (f as { _id: string })._id) === currentUser._id
            )
          );
        }
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => {
        setIsLoading(false);
        setBlogsLoading(false);
      });
  }, [id, currentUser]);

  const handleFollow = async () => {
    if (!isAuthenticated) { toast.error('Please login'); return; }
    try {
      await userApi.followUser(id);
      setIsFollowing(!isFollowing);
      if (profile) {
        setProfile({
          ...profile,
          followers: isFollowing
            ? profile.followers.filter((f) => (typeof f === 'string' ? f : (f as { _id: string })._id) !== currentUser?._id)
            : [...profile.followers, { _id: currentUser!._id, name: currentUser!.name }],
        });
      }
      toast.success(isFollowing ? 'Unfollowed' : 'Following!');
    } catch {
      toast.error('Failed to update follow');
    }
  };

  const isOwnProfile = currentUser?._id === id;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-10 max-w-4xl space-y-6">
        <div className="flex items-center gap-5">
          <Skeleton className="h-24 w-24 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => <BlogCardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-2">User not found</h1>
        <Button asChild><Link href="/">Go home</Link></Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl">
      {/* Profile header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-8">
        <Avatar className="h-24 w-24">
          <AvatarImage src={profile.profileImage} />
          <AvatarFallback className="bg-primary text-primary-foreground text-3xl font-bold">
            {profile.name?.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold">{profile.name}</h1>
            {profile.role === 'admin' && (
              <Badge variant="secondary" className="text-xs">Admin</Badge>
            )}
          </div>
          {profile.bio && <p className="text-muted-foreground mb-3">{profile.bio}</p>}

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-3">
            <span className="flex items-center gap-1.5">
              <FileText className="h-4 w-4" />
              {profile.blogCount || blogs.length} blogs
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              {profile.followers.length} followers
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              {profile.following.length} following
            </span>
          </div>

          <div className="flex items-center gap-3">
            {profile.social?.github && (
              <a href={profile.social.github} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors text-xs" aria-label="GitHub">
                GitHub
              </a>
            )}
            {profile.social?.linkedin && (
              <a href={profile.social.linkedin} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors text-xs" aria-label="LinkedIn">
                LinkedIn
              </a>
            )}
            {profile.social?.website && (
              <a href={profile.social.website} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Website">
                <Globe className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isOwnProfile ? (
            <Button variant="outline" asChild className="gap-2">
              <Link href="/settings">
                <Settings className="h-4 w-4" />
                Edit Profile
              </Link>
            </Button>
          ) : isAuthenticated ? (
            <Button
              variant={isFollowing ? 'outline' : 'default'}
              className="gap-2"
              onClick={handleFollow}
            >
              {isFollowing ? <UserMinus className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
              {isFollowing ? 'Unfollow' : 'Follow'}
            </Button>
          ) : null}
        </div>
      </div>

      {/* Blogs */}
      <h2 className="text-xl font-bold mb-4">Articles by {profile.name}</h2>
      {blogsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => <BlogCardSkeleton key={i} />)}
        </div>
      ) : blogs.length === 0 ? (
        <div className="text-center py-10 text-muted-foreground">
          <p>No published articles yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {blogs.map((blog, i) => <BlogCard key={blog._id} blog={blog} index={i} />)}
        </div>
      )}
    </div>
  );
}
