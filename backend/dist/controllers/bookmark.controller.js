"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeBookmark = exports.getBookmarks = exports.toggleBookmark = void 0;
const Bookmark_model_1 = require("../models/Bookmark.model");
const Blog_model_1 = require("../models/Blog.model");
const response_utils_1 = require("../utils/response.utils");
const toggleBookmark = async (req, res) => {
    try {
        const { blogId } = req.body;
        const userId = req.user._id;
        const blog = await Blog_model_1.Blog.findById(blogId);
        if (!blog || !blog.isPublished) {
            (0, response_utils_1.sendError)(res, 'Blog not found', 404);
            return;
        }
        const existing = await Bookmark_model_1.Bookmark.findOne({ user: userId, blog: blogId });
        if (existing) {
            await Bookmark_model_1.Bookmark.findByIdAndDelete(existing._id);
            await Blog_model_1.Blog.findByIdAndUpdate(blogId, { $pull: { bookmarks: userId } });
            (0, response_utils_1.sendSuccess)(res, 'Bookmark removed');
        }
        else {
            await Bookmark_model_1.Bookmark.create({ user: userId, blog: blogId });
            await Blog_model_1.Blog.findByIdAndUpdate(blogId, { $addToSet: { bookmarks: userId } });
            (0, response_utils_1.sendSuccess)(res, 'Blog bookmarked', null, 201);
        }
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to toggle bookmark', 500);
    }
};
exports.toggleBookmark = toggleBookmark;
const getBookmarks = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, parseInt(req.query.limit) || 10);
        const skip = (page - 1) * limit;
        const userId = req.user._id;
        const [bookmarks, total] = await Promise.all([
            Bookmark_model_1.Bookmark.find({ user: userId })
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
            Bookmark_model_1.Bookmark.countDocuments({ user: userId }),
        ]);
        (0, response_utils_1.sendSuccess)(res, 'Bookmarks retrieved', bookmarks, 200, (0, response_utils_1.buildPagination)(total, page, limit));
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to get bookmarks', 500);
    }
};
exports.getBookmarks = getBookmarks;
const removeBookmark = async (req, res) => {
    try {
        const bookmark = await Bookmark_model_1.Bookmark.findById(req.params.id);
        if (!bookmark) {
            (0, response_utils_1.sendError)(res, 'Bookmark not found', 404);
            return;
        }
        if (bookmark.user.toString() !== req.user._id.toString()) {
            (0, response_utils_1.sendError)(res, 'Not authorized', 403);
            return;
        }
        await Blog_model_1.Blog.findByIdAndUpdate(bookmark.blog, { $pull: { bookmarks: req.user._id } });
        await Bookmark_model_1.Bookmark.findByIdAndDelete(req.params.id);
        (0, response_utils_1.sendSuccess)(res, 'Bookmark removed');
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to remove bookmark', 500);
    }
};
exports.removeBookmark = removeBookmark;
//# sourceMappingURL=bookmark.controller.js.map