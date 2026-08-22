"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toggleCommentLike = exports.deleteComment = exports.updateComment = exports.createComment = exports.getComments = void 0;
const Comment_model_1 = require("../models/Comment.model");
const Blog_model_1 = require("../models/Blog.model");
const response_utils_1 = require("../utils/response.utils");
const notification_utils_1 = require("../utils/notification.utils");
const getComments = async (req, res) => {
    try {
        const { blogId } = req.params;
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, parseInt(req.query.limit) || 20);
        const skip = (page - 1) * limit;
        const [comments, total] = await Promise.all([
            Comment_model_1.Comment.find({ blog: blogId, parent: null })
                .populate('author', 'name profileImage bio')
                .populate({
                path: 'replies',
                populate: { path: 'author', select: 'name profileImage' },
            })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Comment_model_1.Comment.countDocuments({ blog: blogId, parent: null }),
        ]);
        const enriched = await Promise.all(comments.map(async (comment) => {
            const replies = await Comment_model_1.Comment.find({ parent: comment._id })
                .populate('author', 'name profileImage bio')
                .sort({ createdAt: 1 });
            return { ...comment.toJSON(), replies };
        }));
        (0, response_utils_1.sendSuccess)(res, 'Comments retrieved', enriched, 200, (0, response_utils_1.buildPagination)(total, page, limit));
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to get comments', 500);
    }
};
exports.getComments = getComments;
const createComment = async (req, res) => {
    try {
        const { content, blogId, parentId } = req.body;
        const blog = await Blog_model_1.Blog.findById(blogId);
        if (!blog || !blog.isPublished) {
            (0, response_utils_1.sendError)(res, 'Blog not found', 404);
            return;
        }
        if (parentId) {
            const parentComment = await Comment_model_1.Comment.findById(parentId);
            if (!parentComment) {
                (0, response_utils_1.sendError)(res, 'Parent comment not found', 404);
                return;
            }
        }
        const comment = await Comment_model_1.Comment.create({
            content,
            author: req.user._id,
            blog: blogId,
            parent: parentId || null,
        });
        const populated = await comment.populate('author', 'name profileImage bio');
        if (parentId) {
            const parent = await Comment_model_1.Comment.findById(parentId);
            if (parent && parent.author.toString() !== req.user._id.toString()) {
                await (0, notification_utils_1.createNotification)(parent.author, req.user._id, 'reply', blog._id, comment._id);
            }
        }
        else if (blog.author.toString() !== req.user._id.toString()) {
            await (0, notification_utils_1.createNotification)(blog.author, req.user._id, 'comment', blog._id, comment._id);
        }
        (0, response_utils_1.sendSuccess)(res, 'Comment created', populated, 201);
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to create comment', 500);
    }
};
exports.createComment = createComment;
const updateComment = async (req, res) => {
    try {
        const comment = await Comment_model_1.Comment.findById(req.params.id);
        if (!comment) {
            (0, response_utils_1.sendError)(res, 'Comment not found', 404);
            return;
        }
        if (comment.author.toString() !== req.user._id.toString()) {
            (0, response_utils_1.sendError)(res, 'Not authorized to edit this comment', 403);
            return;
        }
        comment.content = req.body.content;
        comment.isEdited = true;
        await comment.save();
        const populated = await comment.populate('author', 'name profileImage');
        (0, response_utils_1.sendSuccess)(res, 'Comment updated', populated);
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to update comment', 500);
    }
};
exports.updateComment = updateComment;
const deleteComment = async (req, res) => {
    try {
        const comment = await Comment_model_1.Comment.findById(req.params.id);
        if (!comment) {
            (0, response_utils_1.sendError)(res, 'Comment not found', 404);
            return;
        }
        if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            (0, response_utils_1.sendError)(res, 'Not authorized to delete this comment', 403);
            return;
        }
        await Comment_model_1.Comment.deleteMany({ parent: comment._id });
        await Comment_model_1.Comment.findByIdAndDelete(req.params.id);
        (0, response_utils_1.sendSuccess)(res, 'Comment deleted');
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to delete comment', 500);
    }
};
exports.deleteComment = deleteComment;
const toggleCommentLike = async (req, res) => {
    try {
        const comment = await Comment_model_1.Comment.findById(req.params.id);
        if (!comment) {
            (0, response_utils_1.sendError)(res, 'Comment not found', 404);
            return;
        }
        const userId = req.user._id;
        const hasLiked = comment.likes.some((l) => l.toString() === userId.toString());
        if (hasLiked) {
            await Comment_model_1.Comment.findByIdAndUpdate(comment._id, { $pull: { likes: userId } });
            (0, response_utils_1.sendSuccess)(res, 'Comment unliked');
        }
        else {
            await Comment_model_1.Comment.findByIdAndUpdate(comment._id, { $addToSet: { likes: userId } });
            (0, response_utils_1.sendSuccess)(res, 'Comment liked');
        }
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to toggle comment like', 500);
    }
};
exports.toggleCommentLike = toggleCommentLike;
//# sourceMappingURL=comment.controller.js.map