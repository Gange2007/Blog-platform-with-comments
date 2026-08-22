import { Response } from 'express';
import { AuthRequest } from '../types';
import { Notification } from '../models/Notification.model';
import { sendSuccess, sendError, buildPagination } from '../utils/response.utils';

export const getNotifications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, parseInt(req.query.limit as string) || 20);
    const skip = (page - 1) * limit;

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find({ recipient: req.user!._id })
        .populate('sender', 'name profileImage')
        .populate('blog', 'title slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Notification.countDocuments({ recipient: req.user!._id }),
      Notification.countDocuments({ recipient: req.user!._id, isRead: false }),
    ]);

    sendSuccess(
      res,
      'Notifications retrieved',
      { notifications, unreadCount },
      200,
      buildPagination(total, page, limit)
    );
  } catch {
    sendError(res, 'Failed to get notifications', 500);
  }
};

export const markAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    if (id === 'all' || req.path.endsWith('/read-all')) {
      await Notification.updateMany({ recipient: req.user!._id, isRead: false }, { isRead: true });
      sendSuccess(res, 'All notifications marked as read');
    } else {
      const notification = await Notification.findOneAndUpdate(
        { _id: id, recipient: req.user!._id },
        { isRead: true },
        { new: true }
      );
      if (!notification) {
        sendError(res, 'Notification not found', 404);
        return;
      }
      sendSuccess(res, 'Notification marked as read', notification);
    }
  } catch {
    sendError(res, 'Failed to mark notification as read', 500);
  }
};

export const deleteNotification = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      recipient: req.user!._id,
    });

    if (!notification) {
      sendError(res, 'Notification not found', 404);
      return;
    }

    sendSuccess(res, 'Notification deleted');
  } catch {
    sendError(res, 'Failed to delete notification', 500);
  }
};
