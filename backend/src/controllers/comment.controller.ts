import { Response } from 'express';
import { AuthRequest } from '../types';
import { Comment } from '../models/Comment.model';
import { Blog } from '../models/Blog.model';
import { sendSuccess, sendError, buildPagination } from '../utils/response.utils';
import { createNotification } from '../utils/notification.utils';
import { Types } from 'mongoose';

export const getComments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { blogId } = req.params;
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, parseInt(req.query.limit as string) || 20);
    const skip = (page - 1) * limit;

    // Fetch top-level comments only
    const [comments, total] = await Promise.all([
      Comment.find({ blog: blogId, parent: null })
        .populate('author', 'name profileImage bio')
        .populate({
          path: 'replies',
          populate: { path: 'author', select: 'name profileImage' },
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Comment.countDocuments({ blog: blogId, parent: null }),
    ]);

    // For each comment, populate nested replies
    const enriched = await Promise.all(
      comments.map(async (comment) => {
        const replies = await Comment.find({ parent: comment._id })
          .populate('author', 'name profileImage bio')
          .sort({ createdAt: 1 });
        return { ...comment.toJSON(), replies };
      })
    );

    sendSuccess(res, 'Comments retrieved', enriched, 200, buildPagination(total, page, limit));
  } catch {
    sendError(res, 'Failed to get comments', 500);
  }
};

export const createComment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { content, blogId, parentId } = req.body;

    const blog = await Blog.findById(blogId);
    if (!blog || !blog.isPublished) {
      sendError(res, 'Blog not found', 404);
      return;
    }

    if (parentId) {
      const parentComment = await Comment.findById(parentId);
      if (!parentComment) {
        sendError(res, 'Parent comment not found', 404);
        return;
      }
    }

    const comment = await Comment.create({
      content,
      author: req.user!._id,
      blog: blogId,
      parent: parentId || null,
    });

    const populated = await comment.populate('author', 'name profileImage bio');

    // Create notification
    if (parentId) {
      const parent = await Comment.findById(parentId);
      if (parent && parent.author.toString() !== req.user!._id.toString()) {
        await createNotification(
          parent.author as Types.ObjectId,
          req.user!._id,
          'reply',
          blog._id as Types.ObjectId,
          comment._id as Types.ObjectId
        );
      }
    } else if (blog.author.toString() !== req.user!._id.toString()) {
      await createNotification(
        blog.author as Types.ObjectId,
        req.user!._id,
        'comment',
        blog._id as Types.ObjectId,
        comment._id as Types.ObjectId
      );
    }

    sendSuccess(res, 'Comment created', populated, 201);
  } catch {
    sendError(res, 'Failed to create comment', 500);
  }
};

export const updateComment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      sendError(res, 'Comment not found', 404);
      return;
    }

    if (comment.author.toString() !== req.user!._id.toString()) {
      sendError(res, 'Not authorized to edit this comment', 403);
      return;
    }

    comment.content = req.body.content;
    comment.isEdited = true;
    await comment.save();

    const populated = await comment.populate('author', 'name profileImage');

    sendSuccess(res, 'Comment updated', populated);
  } catch {
    sendError(res, 'Failed to update comment', 500);
  }
};

export const deleteComment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      sendError(res, 'Comment not found', 404);
      return;
    }

    if (comment.author.toString() !== req.user!._id.toString() && req.user!.role !== 'admin') {
      sendError(res, 'Not authorized to delete this comment', 403);
      return;
    }

    // Delete replies too
    await Comment.deleteMany({ parent: comment._id });
    await Comment.findByIdAndDelete(req.params.id);

    sendSuccess(res, 'Comment deleted');
  } catch {
    sendError(res, 'Failed to delete comment', 500);
  }
};

export const toggleCommentLike = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      sendError(res, 'Comment not found', 404);
      return;
    }

    const userId = req.user!._id;
    const hasLiked = comment.likes.some((l) => l.toString() === userId.toString());

    if (hasLiked) {
      await Comment.findByIdAndUpdate(comment._id, { $pull: { likes: userId } });
      sendSuccess(res, 'Comment unliked');
    } else {
      await Comment.findByIdAndUpdate(comment._id, { $addToSet: { likes: userId } });
      sendSuccess(res, 'Comment liked');
    }
  } catch {
    sendError(res, 'Failed to toggle comment like', 500);
  }
};
