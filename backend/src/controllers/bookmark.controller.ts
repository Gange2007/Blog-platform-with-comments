import { Response } from 'express';
import { AuthRequest } from '../types';
import { Bookmark } from '../models/Bookmark.model';
import { Blog } from '../models/Blog.model';
import { sendSuccess, sendError, buildPagination } from '../utils/response.utils';

export const toggleBookmark = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { blogId } = req.body;
    const userId = req.user!._id;

    const blog = await Blog.findById(blogId);
    if (!blog || !blog.isPublished) {
      sendError(res, 'Blog not found', 404);
      return;
    }

    const existing = await Bookmark.findOne({ user: userId, blog: blogId });

    if (existing) {
      await Bookmark.findByIdAndDelete(existing._id);
      await Blog.findByIdAndUpdate(blogId, { $pull: { bookmarks: userId } });
      sendSuccess(res, 'Bookmark removed');
    } else {
      await Bookmark.create({ user: userId, blog: blogId });
      await Blog.findByIdAndUpdate(blogId, { $addToSet: { bookmarks: userId } });
      sendSuccess(res, 'Blog bookmarked', null, 201);
    }
  } catch {
    sendError(res, 'Failed to toggle bookmark', 500);
  }
};

export const getBookmarks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, parseInt(req.query.limit as string) || 10);
    const skip = (page - 1) * limit;
    const userId = req.user!._id;

    const [bookmarks, total] = await Promise.all([
      Bookmark.find({ user: userId })
        .populate({
          path: 'blog',
          select: '-content',
          populate: [
            { path: 'author', select: 'name profileImage' },
            { path: 'category', select: 'name slug color' },
          ],
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Bookmark.countDocuments({ user: userId }),
    ]);

    sendSuccess(res, 'Bookmarks retrieved', bookmarks, 200, buildPagination(total, page, limit));
  } catch {
    sendError(res, 'Failed to get bookmarks', 500);
  }
};

export const removeBookmark = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const bookmark = await Bookmark.findById(req.params.id);
    if (!bookmark) {
      sendError(res, 'Bookmark not found', 404);
      return;
    }

    if (bookmark.user.toString() !== req.user!._id.toString()) {
      sendError(res, 'Not authorized', 403);
      return;
    }

    await Blog.findByIdAndUpdate(bookmark.blog, { $pull: { bookmarks: req.user!._id } });
    await Bookmark.findByIdAndDelete(req.params.id);

    sendSuccess(res, 'Bookmark removed');
  } catch {
    sendError(res, 'Failed to remove bookmark', 500);
  }
};
