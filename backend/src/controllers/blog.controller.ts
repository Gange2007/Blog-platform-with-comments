import { Response } from 'express';
import { AuthRequest } from '../types';
import { Blog } from '../models/Blog.model';
import { Bookmark } from '../models/Bookmark.model';
import { Category } from '../models/Category.model';
import { User } from '../models/User.model';
import { sendSuccess, sendError, buildPagination } from '../utils/response.utils';
import { sanitizeContent } from '../utils/sanitize.utils';
import { createNotification } from '../utils/notification.utils';
import cloudinary, { cloudinaryConfigured } from '../config/cloudinary';
import { Types, SortOrder } from 'mongoose';

const storeLocalCover = (file: Express.Multer.File): string =>
  `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;

export const getBlogs = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, parseInt(req.query.limit as string) || 10);
    const skip = (page - 1) * limit;

    const { search, category, tag, author, sort = 'newest' } = req.query;

    const filter: Record<string, unknown> = { isPublished: true };

    if (search) {
      const searchText = String(search).trim();
      const searchRegex = new RegExp(searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const [matchingAuthors, matchingCategories] = await Promise.all([
        User.find({ name: searchRegex }).select('_id').lean(),
        Category.find({ name: searchRegex }).select('_id').lean(),
      ]);

      filter.$or = [
        { title: searchRegex },
        { content: searchRegex },
        { tags: searchRegex },
        { author: { $in: matchingAuthors.map((author) => author._id) } },
        { category: { $in: matchingCategories.map((category) => category._id) } },
      ];
    }
    if (category) filter.category = category;
    if (tag) filter.tags = { $in: [tag] };
    if (author) filter.author = author;

    const sortMap: { [key: string]: { [field: string]: SortOrder } } = {
      newest: { publishedAt: -1 },
      oldest: { publishedAt: 1 },
      most_viewed: { views: -1 },
      most_liked: { likes: -1 },
      trending: { views: -1 },
    };
    const sortOption = sortMap[sort as string] || sortMap.newest;

    const [blogs, total] = await Promise.all([
      Blog.find(filter)
        .populate('author', 'name profileImage bio')
        .populate('category', 'name slug color')
        .select('-content')
        .sort(sortOption)
        .skip(skip)
        .limit(limit),
      Blog.countDocuments(filter),
    ]);

    sendSuccess(res, 'Blogs retrieved', blogs, 200, buildPagination(total, page, limit));
  } catch {
    sendError(res, 'Failed to get blogs', 500);
  }
};

export const getBlogBySlug = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug, isPublished: true })
      .populate('author', 'name profileImage bio social followers')
      .populate('category', 'name slug color');

    if (!blog) {
      sendError(res, 'Blog not found', 404);
      return;
    }

    // Increment view count
    await Blog.findByIdAndUpdate(blog._id, { $inc: { views: 1 } });

    sendSuccess(res, 'Blog retrieved', blog);
  } catch {
    sendError(res, 'Failed to get blog', 500);
  }
};

export const createBlog = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, content, category, tags, isPublished } = req.body;

    const sanitizedContent = sanitizeContent(content);

    const published = isPublished === true || isPublished === 'true';
    const blogData: Record<string, unknown> = {
      title,
      content: sanitizedContent,
      category,
      tags: tags || [],
      author: req.user!._id,
      isPublished: published,
    };

    // Handle cover image
    if (req.file && cloudinaryConfigured) {
      const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'blog-platform/covers', transformation: [{ width: 1200, height: 630, crop: 'fill' }] },
          (error, result) => {
            if (error || !result) reject(error);
            else resolve(result as { secure_url: string; public_id: string });
          }
        );
        stream.end(req.file!.buffer);
      });
      blogData.coverImage = result.secure_url;
      blogData.coverImagePublicId = result.public_id;
    } else if (req.file) {
      blogData.coverImage = storeLocalCover(req.file);
    }

    const blog = await Blog.create(blogData);
    const populated = await blog.populate([
      { path: 'author', select: 'name profileImage' },
      { path: 'category', select: 'name slug color' },
    ]);

    if (published) {
      const followers = await User.find({ following: req.user!._id, isActive: true }).select('_id');
      await Promise.all(followers.map((follower) =>
        createNotification(follower._id, req.user!._id, 'blog_published', blog._id as Types.ObjectId)
      ));
    }

    sendSuccess(res, 'Blog created successfully', populated, 201);
  } catch (error) {
    sendError(res, 'Failed to create blog', 500);
  }
};

export const updateBlog = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      sendError(res, 'Blog not found', 404);
      return;
    }

    if (blog.author.toString() !== req.user!._id.toString() && req.user!.role !== 'admin') {
      sendError(res, 'Not authorized to update this blog', 403);
      return;
    }

    const { title, content, category, tags, isPublished } = req.body;
    const updateData: Record<string, unknown> = {};
    const wasPublished = blog.isPublished;
    const willPublish = isPublished === true || isPublished === 'true';

    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = sanitizeContent(content);
    if (category !== undefined) updateData.category = category;
    if (tags !== undefined) updateData.tags = tags;
    if (isPublished !== undefined) updateData.isPublished = willPublish;

    if (req.file && cloudinaryConfigured) {
      if (blog.coverImagePublicId) {
        await cloudinary.uploader.destroy(blog.coverImagePublicId);
      }
      const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'blog-platform/covers', transformation: [{ width: 1200, height: 630, crop: 'fill' }] },
          (error, result) => {
            if (error || !result) reject(error);
            else resolve(result as { secure_url: string; public_id: string });
          }
        );
        stream.end(req.file!.buffer);
      });
      updateData.coverImage = result.secure_url;
      updateData.coverImagePublicId = result.public_id;
    } else if (req.file) {
      updateData.coverImage = storeLocalCover(req.file);
      updateData.coverImagePublicId = '';
    }

    const updated = await Blog.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    )
      .populate('author', 'name profileImage')
      .populate('category', 'name slug color');

    if (!wasPublished && willPublish) {
      const followers = await User.find({ following: req.user!._id, isActive: true }).select('_id');
      await Promise.all(followers.map((follower) =>
        createNotification(follower._id, req.user!._id, 'blog_published', blog._id as Types.ObjectId)
      ));
    }

    sendSuccess(res, 'Blog updated successfully', updated);
  } catch {
    sendError(res, 'Failed to update blog', 500);
  }
};

export const deleteBlog = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      sendError(res, 'Blog not found', 404);
      return;
    }

    if (blog.author.toString() !== req.user!._id.toString() && req.user!.role !== 'admin') {
      sendError(res, 'Not authorized to delete this blog', 403);
      return;
    }

    if (blog.coverImagePublicId && cloudinaryConfigured) {
      await cloudinary.uploader.destroy(blog.coverImagePublicId);
    }

    await Blog.findByIdAndDelete(req.params.id);

    sendSuccess(res, 'Blog deleted successfully');
  } catch {
    sendError(res, 'Failed to delete blog', 500);
  }
};

export const getUserBlogs = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, parseInt(req.query.limit as string) || 10);
    const skip = (page - 1) * limit;
    const userId = req.params.userId;
    const status = req.query.status as string;

    const filter: Record<string, unknown> = { author: userId };
    if (status === 'published') filter.isPublished = true;
    else if (status === 'draft') filter.isPublished = false;

    const [blogs, total] = await Promise.all([
      Blog.find(filter)
        .populate('category', 'name slug color')
        .select('-content')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Blog.countDocuments(filter),
    ]);

    sendSuccess(res, 'User blogs retrieved', blogs, 200, buildPagination(total, page, limit));
  } catch {
    sendError(res, 'Failed to get user blogs', 500);
  }
};

export const getAdminBlogs = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, parseInt(req.query.limit as string) || 20);
    const skip = (page - 1) * limit;

    const [blogs, total] = await Promise.all([
      Blog.find()
        .populate('author', 'name email profileImage')
        .populate('category', 'name slug')
        .select('-content')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Blog.countDocuments(),
    ]);

    sendSuccess(res, 'All blogs retrieved', blogs, 200, buildPagination(total, page, limit));
  } catch {
    sendError(res, 'Failed to get blogs', 500);
  }
};

export const getDashboardStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!._id;

    const [
      totalBlogs,
      publishedBlogs,
      draftBlogs,
      viewsAgg,
      likesAgg,
      recentBlogs,
    ] = await Promise.all([
      Blog.countDocuments({ author: userId }),
      Blog.countDocuments({ author: userId, isPublished: true }),
      Blog.countDocuments({ author: userId, isPublished: false }),
      Blog.aggregate([
        { $match: { author: userId } },
        { $group: { _id: null, total: { $sum: '$views' } } },
      ]),
      Blog.aggregate([
        { $match: { author: userId } },
        { $project: { likesCount: { $size: '$likes' } } },
        { $group: { _id: null, total: { $sum: '$likesCount' } } },
      ]),
      Blog.find({ author: userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('category', 'name slug color')
        .select('title slug views likes isPublished createdAt'),
    ]);

    sendSuccess(res, 'Dashboard stats retrieved', {
      totalBlogs,
      publishedBlogs,
      draftBlogs,
      totalViews: viewsAgg[0]?.total || 0,
      totalLikes: likesAgg[0]?.total || 0,
      recentBlogs,
    });
  } catch {
    sendError(res, 'Failed to get dashboard stats', 500);
  }
};

export const getAdminStats = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { User: UserModel } = await import('../models/User.model');
    const { Comment } = await import('../models/Comment.model');

    const [
      totalUsers,
      totalBlogs,
      totalComments,
      mostViewedBlogs,
      mostActiveUsers,
    ] = await Promise.all([
      UserModel.countDocuments({ isActive: true }),
      Blog.countDocuments(),
      Comment.countDocuments(),
      Blog.find({ isPublished: true })
        .sort({ views: -1 })
        .limit(5)
        .populate('author', 'name')
        .select('title slug views likes'),
      Blog.aggregate([
        { $group: { _id: '$author', blogCount: { $sum: 1 }, totalViews: { $sum: '$views' } } },
        { $sort: { blogCount: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
        { $unwind: '$user' },
        { $project: { blogCount: 1, totalViews: 1, 'user.name': 1, 'user.profileImage': 1, 'user.email': 1 } },
      ]),
    ]);

    sendSuccess(res, 'Admin stats retrieved', {
      totalUsers,
      totalBlogs,
      totalComments,
      mostViewedBlogs,
      mostActiveUsers,
    });
  } catch {
    sendError(res, 'Failed to get admin stats', 500);
  }
};
