"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAdminStats = exports.getDashboardStats = exports.getAdminBlogs = exports.getUserBlogs = exports.deleteBlog = exports.updateBlog = exports.createBlog = exports.getBlogBySlug = exports.getBlogs = void 0;
const Blog_model_1 = require("../models/Blog.model");
const Category_model_1 = require("../models/Category.model");
const User_model_1 = require("../models/User.model");
const response_utils_1 = require("../utils/response.utils");
const sanitize_utils_1 = require("../utils/sanitize.utils");
const notification_utils_1 = require("../utils/notification.utils");
const cloudinary_1 = __importStar(require("../config/cloudinary"));
const storeLocalCover = (file) => `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
const getBlogs = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, parseInt(req.query.limit) || 10);
        const skip = (page - 1) * limit;
        const { search, category, tag, author, sort = 'newest' } = req.query;
        const filter = { isPublished: true };
        if (search) {
            const searchText = String(search).trim();
            const searchRegex = new RegExp(searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
            const [matchingAuthors, matchingCategories] = await Promise.all([
                User_model_1.User.find({ name: searchRegex }).select('_id').lean(),
                Category_model_1.Category.find({ name: searchRegex }).select('_id').lean(),
            ]);
            filter.$or = [
                { title: searchRegex },
                { content: searchRegex },
                { tags: searchRegex },
                { author: { $in: matchingAuthors.map((author) => author._id) } },
                { category: { $in: matchingCategories.map((category) => category._id) } },
            ];
        }
        if (category)
            filter.category = category;
        if (tag)
            filter.tags = { $in: [tag] };
        if (author)
            filter.author = author;
        const sortMap = {
            newest: { publishedAt: -1 },
            oldest: { publishedAt: 1 },
            most_viewed: { views: -1 },
            most_liked: { likes: -1 },
            trending: { views: -1 },
        };
        const sortOption = sortMap[sort] || sortMap.newest;
        const [blogs, total] = await Promise.all([
            Blog_model_1.Blog.find(filter)
                .populate('author', 'name profileImage bio')
                .populate('category', 'name slug color')
                .select('-content')
                .sort(sortOption)
                .skip(skip)
                .limit(limit),
            Blog_model_1.Blog.countDocuments(filter),
        ]);
        (0, response_utils_1.sendSuccess)(res, 'Blogs retrieved', blogs, 200, (0, response_utils_1.buildPagination)(total, page, limit));
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to get blogs', 500);
    }
};
exports.getBlogs = getBlogs;
const getBlogBySlug = async (req, res) => {
    try {
        const blog = await Blog_model_1.Blog.findOne({ slug: req.params.slug, isPublished: true })
            .populate('author', 'name profileImage bio social followers')
            .populate('category', 'name slug color');
        if (!blog) {
            (0, response_utils_1.sendError)(res, 'Blog not found', 404);
            return;
        }
        await Blog_model_1.Blog.findByIdAndUpdate(blog._id, { $inc: { views: 1 } });
        (0, response_utils_1.sendSuccess)(res, 'Blog retrieved', blog);
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to get blog', 500);
    }
};
exports.getBlogBySlug = getBlogBySlug;
const createBlog = async (req, res) => {
    try {
        const { title, content, category, tags, isPublished } = req.body;
        const sanitizedContent = (0, sanitize_utils_1.sanitizeContent)(content);
        const published = isPublished === true || isPublished === 'true';
        const blogData = {
            title,
            content: sanitizedContent,
            category,
            tags: tags || [],
            author: req.user._id,
            isPublished: published,
        };
        if (req.file && cloudinary_1.cloudinaryConfigured) {
            const result = await new Promise((resolve, reject) => {
                const stream = cloudinary_1.default.uploader.upload_stream({ folder: 'blog-platform/covers', transformation: [{ width: 1200, height: 630, crop: 'fill' }] }, (error, result) => {
                    if (error || !result)
                        reject(error);
                    else
                        resolve(result);
                });
                stream.end(req.file.buffer);
            });
            blogData.coverImage = result.secure_url;
            blogData.coverImagePublicId = result.public_id;
        }
        else if (req.file) {
            blogData.coverImage = storeLocalCover(req.file);
        }
        const blog = await Blog_model_1.Blog.create(blogData);
        const populated = await blog.populate([
            { path: 'author', select: 'name profileImage' },
            { path: 'category', select: 'name slug color' },
        ]);
        if (published) {
            const followers = await User_model_1.User.find({ following: req.user._id, isActive: true }).select('_id');
            await Promise.all(followers.map((follower) => (0, notification_utils_1.createNotification)(follower._id, req.user._id, 'blog_published', blog._id)));
        }
        (0, response_utils_1.sendSuccess)(res, 'Blog created successfully', populated, 201);
    }
    catch (error) {
        (0, response_utils_1.sendError)(res, 'Failed to create blog', 500);
    }
};
exports.createBlog = createBlog;
const updateBlog = async (req, res) => {
    try {
        const blog = await Blog_model_1.Blog.findById(req.params.id);
        if (!blog) {
            (0, response_utils_1.sendError)(res, 'Blog not found', 404);
            return;
        }
        if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            (0, response_utils_1.sendError)(res, 'Not authorized to update this blog', 403);
            return;
        }
        const { title, content, category, tags, isPublished } = req.body;
        const updateData = {};
        const wasPublished = blog.isPublished;
        const willPublish = isPublished === true || isPublished === 'true';
        if (title !== undefined)
            updateData.title = title;
        if (content !== undefined)
            updateData.content = (0, sanitize_utils_1.sanitizeContent)(content);
        if (category !== undefined)
            updateData.category = category;
        if (tags !== undefined)
            updateData.tags = tags;
        if (isPublished !== undefined)
            updateData.isPublished = willPublish;
        if (req.file && cloudinary_1.cloudinaryConfigured) {
            if (blog.coverImagePublicId) {
                await cloudinary_1.default.uploader.destroy(blog.coverImagePublicId);
            }
            const result = await new Promise((resolve, reject) => {
                const stream = cloudinary_1.default.uploader.upload_stream({ folder: 'blog-platform/covers', transformation: [{ width: 1200, height: 630, crop: 'fill' }] }, (error, result) => {
                    if (error || !result)
                        reject(error);
                    else
                        resolve(result);
                });
                stream.end(req.file.buffer);
            });
            updateData.coverImage = result.secure_url;
            updateData.coverImagePublicId = result.public_id;
        }
        else if (req.file) {
            updateData.coverImage = storeLocalCover(req.file);
            updateData.coverImagePublicId = '';
        }
        const updated = await Blog_model_1.Blog.findByIdAndUpdate(req.params.id, { $set: updateData }, { new: true, runValidators: true })
            .populate('author', 'name profileImage')
            .populate('category', 'name slug color');
        if (!wasPublished && willPublish) {
            const followers = await User_model_1.User.find({ following: req.user._id, isActive: true }).select('_id');
            await Promise.all(followers.map((follower) => (0, notification_utils_1.createNotification)(follower._id, req.user._id, 'blog_published', blog._id)));
        }
        (0, response_utils_1.sendSuccess)(res, 'Blog updated successfully', updated);
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to update blog', 500);
    }
};
exports.updateBlog = updateBlog;
const deleteBlog = async (req, res) => {
    try {
        const blog = await Blog_model_1.Blog.findById(req.params.id);
        if (!blog) {
            (0, response_utils_1.sendError)(res, 'Blog not found', 404);
            return;
        }
        if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            (0, response_utils_1.sendError)(res, 'Not authorized to delete this blog', 403);
            return;
        }
        if (blog.coverImagePublicId && cloudinary_1.cloudinaryConfigured) {
            await cloudinary_1.default.uploader.destroy(blog.coverImagePublicId);
        }
        await Blog_model_1.Blog.findByIdAndDelete(req.params.id);
        (0, response_utils_1.sendSuccess)(res, 'Blog deleted successfully');
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to delete blog', 500);
    }
};
exports.deleteBlog = deleteBlog;
const getUserBlogs = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, parseInt(req.query.limit) || 10);
        const skip = (page - 1) * limit;
        const userId = req.params.userId;
        const status = req.query.status;
        const filter = { author: userId };
        if (status === 'published')
            filter.isPublished = true;
        else if (status === 'draft')
            filter.isPublished = false;
        const [blogs, total] = await Promise.all([
            Blog_model_1.Blog.find(filter)
                .populate('category', 'name slug color')
                .select('-content')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Blog_model_1.Blog.countDocuments(filter),
        ]);
        (0, response_utils_1.sendSuccess)(res, 'User blogs retrieved', blogs, 200, (0, response_utils_1.buildPagination)(total, page, limit));
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to get user blogs', 500);
    }
};
exports.getUserBlogs = getUserBlogs;
const getAdminBlogs = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, parseInt(req.query.limit) || 20);
        const skip = (page - 1) * limit;
        const [blogs, total] = await Promise.all([
            Blog_model_1.Blog.find()
                .populate('author', 'name email profileImage')
                .populate('category', 'name slug')
                .select('-content')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Blog_model_1.Blog.countDocuments(),
        ]);
        (0, response_utils_1.sendSuccess)(res, 'All blogs retrieved', blogs, 200, (0, response_utils_1.buildPagination)(total, page, limit));
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to get blogs', 500);
    }
};
exports.getAdminBlogs = getAdminBlogs;
const getDashboardStats = async (req, res) => {
    try {
        const userId = req.user._id;
        const [totalBlogs, publishedBlogs, draftBlogs, viewsAgg, likesAgg, recentBlogs,] = await Promise.all([
            Blog_model_1.Blog.countDocuments({ author: userId }),
            Blog_model_1.Blog.countDocuments({ author: userId, isPublished: true }),
            Blog_model_1.Blog.countDocuments({ author: userId, isPublished: false }),
            Blog_model_1.Blog.aggregate([
                { $match: { author: userId } },
                { $group: { _id: null, total: { $sum: '$views' } } },
            ]),
            Blog_model_1.Blog.aggregate([
                { $match: { author: userId } },
                { $project: { likesCount: { $size: '$likes' } } },
                { $group: { _id: null, total: { $sum: '$likesCount' } } },
            ]),
            Blog_model_1.Blog.find({ author: userId })
                .sort({ createdAt: -1 })
                .limit(5)
                .populate('category', 'name slug color')
                .select('title slug views likes isPublished createdAt'),
        ]);
        (0, response_utils_1.sendSuccess)(res, 'Dashboard stats retrieved', {
            totalBlogs,
            publishedBlogs,
            draftBlogs,
            totalViews: viewsAgg[0]?.total || 0,
            totalLikes: likesAgg[0]?.total || 0,
            recentBlogs,
        });
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to get dashboard stats', 500);
    }
};
exports.getDashboardStats = getDashboardStats;
const getAdminStats = async (_req, res) => {
    try {
        const { User: UserModel } = await Promise.resolve().then(() => __importStar(require('../models/User.model')));
        const { Comment } = await Promise.resolve().then(() => __importStar(require('../models/Comment.model')));
        const [totalUsers, totalBlogs, totalComments, mostViewedBlogs, mostActiveUsers,] = await Promise.all([
            UserModel.countDocuments({ isActive: true }),
            Blog_model_1.Blog.countDocuments(),
            Comment.countDocuments(),
            Blog_model_1.Blog.find({ isPublished: true })
                .sort({ views: -1 })
                .limit(5)
                .populate('author', 'name')
                .select('title slug views likes'),
            Blog_model_1.Blog.aggregate([
                { $group: { _id: '$author', blogCount: { $sum: 1 }, totalViews: { $sum: '$views' } } },
                { $sort: { blogCount: -1 } },
                { $limit: 5 },
                { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
                { $unwind: '$user' },
                { $project: { blogCount: 1, totalViews: 1, 'user.name': 1, 'user.profileImage': 1, 'user.email': 1 } },
            ]),
        ]);
        (0, response_utils_1.sendSuccess)(res, 'Admin stats retrieved', {
            totalUsers,
            totalBlogs,
            totalComments,
            mostViewedBlogs,
            mostActiveUsers,
        });
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to get admin stats', 500);
    }
};
exports.getAdminStats = getAdminStats;
//# sourceMappingURL=blog.controller.js.map