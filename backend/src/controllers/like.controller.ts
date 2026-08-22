import { Response } from 'express';
import { AuthRequest } from '../types';
import { Like } from '../models/Like.model';
import { Blog } from '../models/Blog.model';
import { Comment } from '../models/Comment.model';
import { sendSuccess, sendError } from '../utils/response.utils';
import { createNotification } from '../utils/notification.utils';
import { Types } from 'mongoose';

export const toggleBlogLike = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { blogId } = req.body;
    const userId = req.user!._id;

    const blog = await Blog.findById(blogId);
    if (!blog || !blog.isPublished) {
      sendError(res, 'Blog not found', 404);
      return;
    }

    const existing = await Like.findOne({ user: userId, blog: blogId });

    if (existing) {
      await Like.findByIdAndDelete(existing._id);
      await Blog.findByIdAndUpdate(blogId, { $pull: { likes: userId } });
      sendSuccess(res, 'Blog unliked');
    } else {
      await Like.create({ user: userId, blog: blogId });
      await Blog.findByIdAndUpdate(blogId, { $addToSet: { likes: userId } });

      if (blog.author.toString() !== userId.toString()) {
        await createNotification(
          blog.author as Types.ObjectId,
          userId,
          'like',
          blog._id as Types.ObjectId
        );
      }

      sendSuccess(res, 'Blog liked', null, 201);
    }
  } catch {
    sendError(res, 'Failed to toggle like', 500);
  }
};

export const toggleCommentLike = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { commentId } = req.body;
    const userId = req.user!._id;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      sendError(res, 'Comment not found', 404);
      return;
    }

    const existing = await Like.findOne({ user: userId, comment: commentId });

    if (existing) {
      await Like.findByIdAndDelete(existing._id);
      await Comment.findByIdAndUpdate(commentId, { $pull: { likes: userId } });
      sendSuccess(res, 'Comment unliked');
    } else {
      await Like.create({ user: userId, comment: commentId });
      await Comment.findByIdAndUpdate(commentId, { $addToSet: { likes: userId } });
      sendSuccess(res, 'Comment liked', null, 201);
    }
  } catch {
    sendError(res, 'Failed to toggle comment like', 500);
  }
};

export const removeLike = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const like = await Like.findById(req.params.id);
    if (!like) {
      sendError(res, 'Like not found', 404);
      return;
    }

    if (like.user.toString() !== req.user!._id.toString()) {
      sendError(res, 'Not authorized', 403);
      return;
    }

    if (like.blog) {
      await Blog.findByIdAndUpdate(like.blog, { $pull: { likes: req.user!._id } });
    }
    if (like.comment) {
      await Comment.findByIdAndUpdate(like.comment, { $pull: { likes: req.user!._id } });
    }

    await Like.findByIdAndDelete(req.params.id);
    sendSuccess(res, 'Like removed');
  } catch {
    sendError(res, 'Failed to remove like', 500);
  }
};
