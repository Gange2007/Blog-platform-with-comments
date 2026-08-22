'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { blogApi, categoryApi, userApi } from '@/lib/api';
import { AdminStats, Category, User, Blog } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Users, FileText, MessageCircle, Eye, TrendingUp,
  Plus, Trash2, Edit, Shield, X, Check,
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function AdminPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('#6366f1');

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated || user?.role !== 'admin') {
        router.push('/');
      }
    }
  }, [isAuthenticated, authLoading, user, router]);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      Promise.all([
        blogApi.getAdminStats(),
        categoryApi.getCategories(),
        userApi.getUsers({ page: 1 }),
        blogApi.getAdminBlogs({ limit: 20 }),
      ]).then(([statsRes, catRes, usersRes, blogsRes]) => {
        setStats(statsRes.data.data || null);
        setCategories(catRes.data.data || []);
        setUsers(usersRes.data.data || []);
        setBlogs(blogsRes.data.data || []);
      }).finally(() => setIsLoading(false));
    }
  }, [isAuthenticated, user]);

  const createCategory = async () => {
    if (!newCatName.trim()) return;
    try {
      const { data } = await categoryApi.createCategory({ name: newCatName.trim(), color: newCatColor });
      if (data.data) setCategories([...categories, data.data]);
      setNewCatName('');
      toast.success('Category created!');
    } catch (error: unknown) {
      const msg = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to create';
      toast.error(msg);
    }
  };

  const deleteCategory = async (id: string) => {
    if (!confirm('Delete this category?')) return;
    try {
      await categoryApi.deleteCategory(id);
      setCategories(categories.filter((c) => c._id !== id));
      toast.success('Category deleted');
    } catch (error: unknown) {
      const msg = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to delete';
      toast.error(msg);
    }
  };

  const deleteBlog = async (id: string) => {
    if (!confirm('Delete this blog?')) return;
    try {
      await blogApi.deleteBlog(id);
      setBlogs(blogs.filter((b) => b._id !== id));
      toast.success('Blog deleted');
    } catch {
      toast.error('Failed to delete blog');
    }
  };

  const deleteUser = async (id: string) => {
    if (!confirm('Deactivate this user?')) return;
    try {
      await userApi.deleteUser(id);
      setUsers(users.filter((u) => u._id !== id));
      toast.success('User deactivated');
    } catch {
      toast.error('Failed to deactivate user');
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="container mx-auto px-4 py-10 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: Users, color: 'text-blue-500' },
    { label: 'Total Blogs', value: stats?.totalBlogs || 0, icon: FileText, color: 'text-green-500' },
    { label: 'Total Comments', value: stats?.totalComments || 0, icon: MessageCircle, color: 'text-violet-500' },
    { label: 'Categories', value: categories.length, icon: TrendingUp, color: 'text-orange-500' },
  ];

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Shield className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold">Admin Panel</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, i) => (
          <motion.div key={card.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card>
              <CardContent className="p-5">
                <card.icon className={`h-5 w-5 ${card.color} mb-2`} />
                <p className="text-2xl font-bold">{card.value.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">{card.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Tabs defaultValue="categories">
        <TabsList className="mb-6">
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="blogs">Blogs</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Categories tab */}
        <TabsContent value="categories">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Manage Categories</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Category name..."
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && createCategory()}
                />
                <input
                  type="color"
                  value={newCatColor}
                  onChange={(e) => setNewCatColor(e.target.value)}
                  className="h-10 w-10 rounded cursor-pointer border"
                  aria-label="Category color"
                />
                <Button onClick={createCategory} className="gap-1.5">
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>

              <div className="space-y-2">
                {categories.map((cat) => (
                  <div key={cat._id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-4 w-4 rounded-full border"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="font-medium text-sm">{cat.name}</span>
                      <Badge variant="secondary" className="text-xs">{cat.slug}</Badge>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={() => deleteCategory(cat._id)}
                      aria-label={`Delete ${cat.name} category`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Blogs tab */}
        <TabsContent value="blogs">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Manage Blogs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {blogs.map((blog) => (
                  <div key={blog._id} className="flex items-start justify-between gap-3 p-3 rounded-lg border">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm line-clamp-1">{blog.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">by {blog.author?.name}</span>
                        <Badge variant={blog.isPublished ? 'default' : 'secondary'} className="text-xs">
                          {blog.isPublished ? 'Published' : 'Draft'}
                        </Badge>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Eye className="h-3 w-3" />{blog.views}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                        <Link href={`/write?edit=${blog._id}`}><Edit className="h-3.5 w-3.5" /></Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => deleteBlog(blog._id)}
                        aria-label={`Delete ${blog.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users tab */}
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Manage Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {users.map((u) => (
                  <div key={u._id} className="flex items-center justify-between gap-3 p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={u.profileImage} />
                        <AvatarFallback className="text-xs">{u.name?.charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{u.name}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={u.role === 'admin' ? 'default' : 'secondary'} className="text-xs">
                        {u.role}
                      </Badge>
                      {u._id !== user?._id && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => deleteUser(u._id)}
                          aria-label={`Deactivate ${u.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics tab */}
        <TabsContent value="analytics">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  Most Viewed Blogs
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {stats?.mostViewedBlogs?.map((blog) => (
                  <div key={blog._id} className="flex items-center justify-between">
                    <p className="text-sm line-clamp-1 flex-1">{blog.title}</p>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground ml-3">
                      <Eye className="h-3 w-3" />{blog.views}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  Most Active Users
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {stats?.mostActiveUsers?.map((item) => (
                  <div key={item._id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-7 w-7">
                        <AvatarImage src={item.user.profileImage} />
                        <AvatarFallback className="text-xs">{item.user.name?.charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <p className="text-sm">{item.user.name}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">{item.blogCount} blogs</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
