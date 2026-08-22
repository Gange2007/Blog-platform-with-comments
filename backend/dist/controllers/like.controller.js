"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeLike = exports.toggleCommentLike = exports.toggleBlogLike = void 0;
const Like_model_1 = require("../models/Like.model");
const Blog_model_1 = require("../models/Blog.model");
const Comment_model_1 = require("../models/Comment.model");
const response_utils_1 = require("../utils/response.utils");
const notification_utils_1 = require("../utils/notification.utils");
const toggleBlogLike = async (req, res) => {
    try {
        const { blogId } = req.body;
        const userId = req.user._id;
        const blog = await Blog_model_1.Blog.findById(blogId);
        if (!blog || !blog.isPublished) {
            (0, response_utils_1.sendError)(res, 'Blog not found', 404);
            return;
        }
        const existing = await Like_model_1.Like.findOne({ user: userId, blog: blogId });
        if (existing) {
            await Like_model_1.Like.findByIdAndDelete(existing._id);
            await Blog_model_1.Blog.findByIdAndUpdate(blogId, { $pull: { likes: userId } });
            (0, response_utils_1.sendSuccess)(res, 'Blog unliked');
        }
        else {
            await Like_model_1.Like.create({ user: userId, blog: blogId });
            await Blog_model_1.Blog.findByIdAndUpdate(blogId, { $addToSet: { likes: userId } });
            if (blog.author.toString() !== userId.toString()) {
                await (0, notification_utils_1.createNotification)(blog.author, userId, 'like', blog._id);
            }
            (0, response_utils_1.sendSuccess)(res, 'Blog liked', null, 201);
        }
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to toggle like', 500);
    }
};
exports.toggleBlogLike = toggleBlogLike;
const toggleCommentLike = async (req, res) => {
    try {
        const { commentId } = req.body;
        const userId = req.user._id;
        const comment = await Comment_model_1.Comment.findById(commentId);
        if (!comment) {
            (0, response_utils_1.sendError)(res, 'Comment not found', 404);
            return;
        }
        const existing = await Like_model_1.Like.findOne({ user: userId, comment: commentId });
        if (existing) {
            await Like_model_1.Like.findByIdAndDelete(existing._id);
            await Comment_model_1.Comment.findByIdAndUpdate(commentId, { $pull: { likes: userId } });
            (0, response_utils_1.sendSuccess)(res, 'Comment unliked');
        }
        else {
            await Like_model_1.Like.create({ user: userId, comment: commentId });
            await Comment_model_1.Comment.findByIdAndUpdate(commentId, { $addToSet: { likes: userId } });
            (0, response_utils_1.sendSuccess)(res, 'Comment liked', null, 201);
        }
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to toggle comment like', 500);
    }
};
exports.toggleCommentLike = toggleCommentLike;
const removeLike = async (req, res) => {
    try {
        const like = await Like_model_1.Like.findById(req.params.id);
        if (!like) {
            (0, response_utils_1.sendError)(res, 'Like not found', 404);
            return;
        }
        if (like.user.toString() !== req.user._id.toString()) {
            (0, response_utils_1.sendError)(res, 'Not authorized', 403);
            return;
        }
        if (like.blog) {
            await Blog_model_1.Blog.findByIdAndUpdate(like.blog, { $pull: { likes: req.user._id } });
        }
        if (like.comment) {
            await Comment_model_1.Comment.findByIdAndUpdate(like.comment, { $pull: { likes: req.user._id } });
        }
        await Like_model_1.Like.findByIdAndDelete(req.params.id);
        (0, response_utils_1.sendSuccess)(res, 'Like removed');
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to remove like', 500);
    }
};
exports.removeLike = removeLike;
//# sourceMappingURL=like.controller.js.map