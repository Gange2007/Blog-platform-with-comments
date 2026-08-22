'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useAuth } from '@/contexts/AuthContext';
import { notificationApi } from '@/lib/api';
import { Notification } from '@/types';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import {
  PenSquare, Sun, Moon, Bell, Menu, X, BookOpen,
  User, Settings, LogOut, LayoutDashboard, Shield,
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState(false);

  const loadNotifications = async () => {
    if (!isAuthenticated) return;
    setNotificationsLoading(true);
    try {
      const { data } = await notificationApi.getNotifications({ limit: 5 });
      setNotifications(data.data?.notifications || []);
      setUnreadCount(data.data?.unreadCount || 0);
      setNotificationsError(false);
    } catch {
      setNotificationsError(true);
    } finally {
      setNotificationsLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    void loadNotifications();
    const interval = window.setInterval(() => void loadNotifications(), 30000);
    return () => window.clearInterval(interval);
  }, [isAuthenticated]);

  const notificationMessage = (notification: Notification) => {
    if (notification.message) return notification.message;
    const sender = notification.sender?.name || 'Someone';
    const title = notification.blog?.title ? ` "${notification.blog.title}"` : '';
    if (notification.type === 'like') return `${sender} liked your article${title}`;
    if (notification.type === 'comment') return `${sender} commented on your article${title}`;
    if (notification.type === 'reply') return `${sender} replied to your comment`;
    if (notification.type === 'follow') return `${sender} started following you`;
    return `${sender} published a new article${title}`;
  };

  const openNotification = async (notification: Notification) => {
    if (!notification.isRead) {
      await notificationApi.markAsRead(notification._id).catch(() => undefined);
      setNotifications((current) => current.map((item) => item._id === notification._id ? { ...item, isRead: true } : item));
      setUnreadCount((current) => Math.max(0, current - 1));
    }
    setNotificationOpen(false);
    router.push(notification.blog ? `/blogs/${notification.blog.slug}` : `/profile/${notification.sender._id}`);
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      router.push('/');
    } catch {
      toast.error('Failed to logout');
    }
  };

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/blogs', label: 'Blogs' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 glass">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <BookOpen className="h-6 w-6 text-primary" />
          <span className="bg-gradient-to-r from-primary to-violet-500 bg-clip-text text-transparent">
            BlogSphere
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label="Toggle theme"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>

          {isAuthenticated ? (
            <>
              <Button asChild size="sm" className="hidden md:flex gap-1">
                <Link href="/write">
                  <PenSquare className="h-4 w-4" />
                  Write
                </Link>
              </Button>

              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Notifications"
                  onClick={() => setNotificationOpen((current) => !current)}
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 min-w-4 h-4 px-1 rounded-full bg-primary text-primary-foreground text-[10px] leading-4 font-semibold">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </Button>
                {notificationOpen && (
                  <div className="absolute right-0 top-11 z-50 w-80 rounded-lg border border-border bg-background p-3 shadow-xl">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-semibold text-sm">Notifications</p>
                      <Link href="/notifications" onClick={() => setNotificationOpen(false)} className="text-xs text-primary hover:underline">View all</Link>
                    </div>
                    {notificationsLoading ? (
                      <div className="space-y-2 py-3"><div className="h-4 rounded bg-muted animate-pulse" /><div className="h-4 w-2/3 rounded bg-muted animate-pulse" /></div>
                    ) : notificationsError ? (
                      <div className="py-4 text-center text-xs text-muted-foreground"><p>Unable to load notifications</p><Button variant="ghost" size="sm" onClick={() => void loadNotifications()}>Retry</Button></div>
                    ) : notifications.length === 0 ? (
                      <p className="py-6 text-center text-sm text-muted-foreground">No notifications yet</p>
                    ) : (
                      <div className="space-y-1">
                        {notifications.map((notification) => (
                          <button key={notification._id} onClick={() => void openNotification(notification)} className={`w-full text-left rounded-md p-2 text-xs hover:bg-muted ${!notification.isRead ? 'bg-primary/5' : ''}`}>
                            <span className="flex gap-2"><span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" /><span>{notificationMessage(notification)}</span></span>
                          </button>
                        ))}
                      </div>
                    )}
                    {unreadCount > 0 && <Button variant="ghost" size="sm" className="w-full mt-2 text-xs" onClick={() => { void notificationApi.markAllRead().then(() => { setUnreadCount(0); setNotifications((current) => current.map((item) => ({ ...item, isRead: true }))); }); }}>Mark all as read</Button>}
                  </div>
                )}
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 rounded-full p-0">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={user?.profileImage} alt={user?.name} />
                      <AvatarFallback className="bg-primary text-primary-foreground text-sm font-semibold">
                        {user?.name?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-1.5">
                    <p className="font-medium text-sm">{user?.name}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                    {user?.role === 'admin' && (
                      <Badge variant="secondary" className="mt-1 text-xs">Admin</Badge>
                    )}
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={`/profile/${user?._id}`} className="cursor-pointer">
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard" className="cursor-pointer">
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/settings" className="cursor-pointer">
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  {user?.role === 'admin' && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin" className="cursor-pointer">
                        <Shield className="mr-2 h-4 w-4" />
                        Admin Panel
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Button variant="ghost" asChild size="sm">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">Get Started</Link>
              </Button>
            </div>
          )}

          {/* Mobile menu toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t overflow-hidden bg-background"
          >
            <div className="container px-4 py-4 flex flex-col gap-3">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-medium hover:text-primary transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              {isAuthenticated ? (
                <>
                  <Link href="/write" onClick={() => setMobileOpen(false)} className="text-sm font-medium hover:text-primary">
                    ✍️ Write
                  </Link>
                  <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="text-sm font-medium hover:text-primary">
                    Dashboard
                  </Link>
                  <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="text-left text-sm text-destructive font-medium">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMobileOpen(false)} className="text-sm font-medium hover:text-primary">
                    Login
                  </Link>
                  <Link href="/register" onClick={() => setMobileOpen(false)} className="text-sm font-medium hover:text-primary">
                    Register
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
