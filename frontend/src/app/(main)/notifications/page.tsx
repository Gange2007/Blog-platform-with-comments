'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { notificationApi } from '@/lib/api';
import { Notification } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Bell, Heart, MessageCircle, UserPlus, BookOpen, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

const notifIcon = {
  like: <Heart className="h-4 w-4 text-red-500" />,
  comment: <MessageCircle className="h-4 w-4 text-blue-500" />,
  reply: <MessageCircle className="h-4 w-4 text-violet-500" />,
  follow: <UserPlus className="h-4 w-4 text-green-500" />,
  blog_published: <BookOpen className="h-4 w-4 text-primary" />,
};

const notifMessage = (n: Notification) => {
  const name = n.sender?.name || 'Someone';
  const title = n.blog?.title || 'your blog';
  switch (n.type) {
    case 'like': return `${name} liked "${title}"`;
    case 'comment': return `${name} commented on "${title}"`;
    case 'reply': return `${name} replied to your comment`;
    case 'follow': return `${name} started following you`;
    case 'blog_published': return `Your blog "${title}" was published`;
    default: return 'New notification';
  }
};

export default function NotificationsPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadError, setLoadError] = useState(false);

  const loadNotifications = async () => {
    setIsLoading(true);
    try {
      const { data } = await notificationApi.getNotifications({ limit: 50 });
      setNotifications(data.data?.notifications || []);
      setUnreadCount(data.data?.unreadCount || 0);
      setLoadError(false);
    } catch {
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.push('/login');
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (isAuthenticated) {
      void loadNotifications();
    }
  }, [isAuthenticated]);

  const markAllRead = async () => {
    try {
      await notificationApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      toast.error('Failed to mark as read');
    }
  };

  const deleteNotif = async (id: string) => {
    try {
      await notificationApi.deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch {
      toast.error('Failed to delete');
    }
  };

  const markRead = async (id: string) => {
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, isRead: true } : n));
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {}
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-2xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Bell className="h-6 w-6" />
            Notifications
            {unreadCount > 0 && (
              <span className="bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full">
                {unreadCount}
              </span>
            )}
          </h1>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllRead}>Mark all as read</Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-3 p-4 rounded-lg border">
              <Skeleton className="h-9 w-9 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="text-center py-16">
          <Bell className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="font-semibold mb-1">Unable to load notifications</h3>
          <Button variant="outline" size="sm" onClick={() => void loadNotifications()}>Retry</Button>
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-16">
          <Bell className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="font-semibold mb-1">No notifications</h3>
          <p className="text-sm text-muted-foreground">You&apos;re all caught up!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => (
            <div
              key={notif._id}
              className={`flex items-start gap-3 p-4 rounded-lg border transition-colors hover:bg-muted/30 ${!notif.isRead ? 'bg-primary/5 border-primary/20' : 'border-border/50'}`}
              onClick={async () => {
                if (!notif.isRead) await markRead(notif._id);
                router.push(notif.blog ? `/blogs/${notif.blog.slug}` : `/profile/${notif.sender._id}`);
              }}
            >
              <div className="relative flex-shrink-0">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={notif.sender?.profileImage} />
                  <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                    {notif.sender?.name?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="absolute -bottom-1 -right-1 bg-background rounded-full p-0.5">
                  {notifIcon[notif.type]}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm">
                  {notifMessage(notif)}
                  {notif.blog && (
                    <Link
                      href={`/blogs/${notif.blog.slug}`}
                      className="font-medium hover:text-primary ml-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      View →
                    </Link>
                  )}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                </p>
              </div>

              <button
                onClick={(e) => { e.stopPropagation(); deleteNotif(notif._id); }}
                className="text-muted-foreground hover:text-destructive flex-shrink-0"
                aria-label="Delete notification"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
