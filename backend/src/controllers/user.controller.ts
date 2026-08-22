import { Response } from 'express';
import { AuthRequest } from '../types';
import { User } from '../models/User.model';
import { Blog } from '../models/Blog.model';
import { Bookmark } from '../models/Bookmark.model';
import { sendSuccess, sendError, buildPagination } from '../utils/response.utils';
import cloudinary from '../config/cloudinary';
import { createNotification } from '../utils/notification.utils';

export const getUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, parseInt(req.query.limit as string) || 10);
    const skip = (page - 1) * limit;
    const search = req.query.search as string;

    const filter: Record<string, unknown> = { isActive: true };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter).select('-password -refreshToken').skip(skip).limit(limit).sort({ createdAt: -1 }),
      User.countDocuments(filter),
    ]);

    sendSuccess(res, 'Users retrieved', users, 200, buildPagination(total, page, limit));
  } catch {
    sendError(res, 'Failed to get users', 500);
  }
};

export const getUserById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -refreshToken')
      .populate('followers', 'name profileImage')
      .populate('following', 'name profileImage');

    if (!user || !user.isActive) {
      sendError(res, 'User not found', 404);
      return;
    }

    const [blogCount, bookmarkCount] = await Promise.all([
      Blog.countDocuments({ author: user._id, isPublished: true }),
      Bookmark.countDocuments({ user: user._id }),
    ]);

    sendSuccess(res, 'User retrieved', { ...user.toJSON(), blogCount, bookmarkCount });
  } catch {
    sendError(res, 'Failed to get user', 500);
  }
};

export const updateUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    if (req.user?._id.toString() !== id && req.user?.role !== 'admin') {
      sendError(res, 'Unauthorized to update this user', 403);
      return;
    }

    const { name, bio, social } = req.body;
    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (bio !== undefined) updateData.bio = bio;
    if (social !== undefined) updateData.social = social;

    // Handle profile image upload
    if (req.file) {
      const user = await User.findById(id);
      if (user?.profileImagePublicId) {
        await cloudinary.uploader.destroy(user.profileImagePublicId);
      }

      const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'blog-platform/avatars', transformation: [{ width: 400, height: 400, crop: 'fill' }] },
          (error, result) => {
            if (error || !result) reject(error);
            else resolve(result as { secure_url: string; public_id: string });
          }
        );
        stream.end(req.file!.buffer);
      });

      updateData.profileImage = result.secure_url;
      updateData.profileImagePublicId = result.public_id;
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password -refreshToken');

    if (!updatedUser) {
      sendError(res, 'User not found', 404);
      return;
    }

    sendSuccess(res, 'User updated successfully', updatedUser);
  } catch {
    sendError(res, 'Failed to update user', 500);
  }
};

export const deleteUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    if (req.user?._id.toString() !== id && req.user?.role !== 'admin') {
      sendError(res, 'Unauthorized to delete this user', 403);
      return;
    }

    const user = await User.findByIdAndUpdate(id, { isActive: false }, { new: true });
    if (!user) {
      sendError(res, 'User not found', 404);
      return;
    }

    sendSuccess(res, 'User deleted successfully');
  } catch {
    sendError(res, 'Failed to delete user', 500);
  }
};

export const followUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const currentUserId = req.user!._id;

    if (currentUserId.toString() === id) {
      sendError(res, 'Cannot follow yourself', 400);
      return;
    }

    const targetUser = await User.findById(id);
    if (!targetUser || !targetUser.isActive) {
      sendError(res, 'User not found', 404);
      return;
    }

    const isFollowing = targetUser.followers.some(
      (f) => f.toString() === currentUserId.toString()
    );

    if (isFollowing) {
      // Unfollow
      await User.findByIdAndUpdate(id, { $pull: { followers: currentUserId } });
      await User.findByIdAndUpdate(currentUserId, { $pull: { following: id } });
      sendSuccess(res, 'Unfollowed successfully');
    } else {
      // Follow
      await User.findByIdAndUpdate(id, { $addToSet: { followers: currentUserId } });
      await User.findByIdAndUpdate(currentUserId, { $addToSet: { following: id } });
      await createNotification(targetUser._id, currentUserId, 'follow');
      sendSuccess(res, 'Followed successfully');
    }
  } catch {
    sendError(res, 'Failed to follow/unfollow user', 500);
  }
};

export const getUserStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.params.id;

    const [totalBlogs, publishedBlogs, draftBlogs, totalViews] = await Promise.all([
      Blog.countDocuments({ author: userId }),
      Blog.countDocuments({ author: userId, isPublished: true }),
      Blog.countDocuments({ author: userId, isPublished: false }),
      Blog.aggregate([
        { $match: { author: userId } },
        { $group: { _id: null, total: { $sum: '$views' } } },
      ]),
    ]);

    sendSuccess(res, 'Stats retrieved', {
      totalBlogs,
      publishedBlogs,
      draftBlogs,
      totalViews: totalViews[0]?.total || 0,
    });
  } catch {
    sendError(res, 'Failed to get stats', 500);
  }
};
