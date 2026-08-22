import { Types } from 'mongoose';
type NotificationType = 'like' | 'comment' | 'reply' | 'follow' | 'blog_published';
export declare const createNotification: (recipientId: Types.ObjectId, senderId: Types.ObjectId, type: NotificationType, blogId?: Types.ObjectId, commentId?: Types.ObjectId, message?: string) => Promise<void>;
export {};
//# sourceMappingURL=notification.utils.d.ts.map