import { Types } from 'mongoose';
import { Notification } from '../models/Notification.model';
import { Blog } from '../models/Blog.model';
import { User } from '../models/User.model';

type NotificationType = 'like' | 'comment' | 'reply' | 'follow' | 'blog_published';

export const createNotification = async (
  recipientId: Types.ObjectId,
  senderId: Types.ObjectId,
  type: NotificationType,
  blogId?: Types.ObjectId,
  commentId?: Types.ObjectId,
  message?: string
): Promise<void> => {
  // Don't notify yourself
  if (recipientId.toString() === senderId.toString()) return;

  const [recipient, sender, blog] = await Promise.all([
    User.findById(recipientId).select('name'),
    User.findById(senderId).select('name'),
    blogId ? Blog.findById(blogId).select('title slug') : null,
  ]);
  if (!recipient || !sender) return;

  const generatedMessage = message || (() => {
    switch (type) {
      case 'like': return `${sender.name} liked your article${blog ? ` "${blog.title}"` : ''}`;
      case 'comment': return `${sender.name} commented on your article${blog ? ` "${blog.title}"` : ''}`;
      case 'reply': return `${sender.name} replied to your comment`;
      case 'follow': return `${sender.name} started following you`;
      case 'blog_published': return `${sender.name} published a new article${blog ? `: "${blog.title}"` : ''}`;
    }
  })();

  await Notification.findOneAndUpdate(
    { recipient: recipientId, sender: senderId, type, blog: blogId || null, comment: commentId || null },
    {
      $setOnInsert: {
        recipient: recipientId,
        sender: senderId,
        type,
        message: generatedMessage,
        blog: blogId || null,
        comment: commentId || null,
        isRead: false,
      },
    },
    { upsert: true, setDefaultsOnInsert: true }
  );
};
