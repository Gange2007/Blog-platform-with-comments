"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserStats = exports.followUser = exports.deleteUser = exports.updateUser = exports.getUserById = exports.getUsers = void 0;
const User_model_1 = require("../models/User.model");
const Blog_model_1 = require("../models/Blog.model");
const Bookmark_model_1 = require("../models/Bookmark.model");
const response_utils_1 = require("../utils/response.utils");
const cloudinary_1 = __importDefault(require("../config/cloudinary"));
const notification_utils_1 = require("../utils/notification.utils");
const getUsers = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, parseInt(req.query.limit) || 10);
        const skip = (page - 1) * limit;
        const search = req.query.search;
        const filter = { isActive: true };
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
            ];
        }
        const [users, total] = await Promise.all([
            User_model_1.User.find(filter).select('-password -refreshToken').skip(skip).limit(limit).sort({ createdAt: -1 }),
            User_model_1.User.countDocuments(filter),
        ]);
        (0, response_utils_1.sendSuccess)(res, 'Users retrieved', users, 200, (0, response_utils_1.buildPagination)(total, page, limit));
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to get users', 500);
    }
};
exports.getUsers = getUsers;
const getUserById = async (req, res) => {
    try {
        const user = await User_model_1.User.findById(req.params.id)
            .select('-password -refreshToken')
            .populate('followers', 'name profileImage')
            .populate('following', 'name profileImage');
        if (!user || !user.isActive) {
            (0, response_utils_1.sendError)(res, 'User not found', 404);
            return;
        }
        const [blogCount, bookmarkCount] = await Promise.all([
            Blog_model_1.Blog.countDocuments({ author: user._id, isPublished: true }),
            Bookmark_model_1.Bookmark.countDocuments({ user: user._id }),
        ]);
        (0, response_utils_1.sendSuccess)(res, 'User retrieved', { ...user.toJSON(), blogCount, bookmarkCount });
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to get user', 500);
    }
};
exports.getUserById = getUserById;
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        if (req.user?._id.toString() !== id && req.user?.role !== 'admin') {
            (0, response_utils_1.sendError)(res, 'Unauthorized to update this user', 403);
            return;
        }
        const { name, bio, social } = req.body;
        const updateData = {};
        if (name !== undefined)
            updateData.name = name;
        if (bio !== undefined)
            updateData.bio = bio;
        if (social !== undefined)
            updateData.social = social;
        if (req.file) {
            const user = await User_model_1.User.findById(id);
            if (user?.profileImagePublicId) {
                await cloudinary_1.default.uploader.destroy(user.profileImagePublicId);
            }
            const result = await new Promise((resolve, reject) => {
                const stream = cloudinary_1.default.uploader.upload_stream({ folder: 'blog-platform/avatars', transformation: [{ width: 400, height: 400, crop: 'fill' }] }, (error, result) => {
                    if (error || !result)
                        reject(error);
                    else
                        resolve(result);
                });
                stream.end(req.file.buffer);
            });
            updateData.profileImage = result.secure_url;
            updateData.profileImagePublicId = result.public_id;
        }
        const updatedUser = await User_model_1.User.findByIdAndUpdate(id, { $set: updateData }, { new: true, runValidators: true }).select('-password -refreshToken');
        if (!updatedUser) {
            (0, response_utils_1.sendError)(res, 'User not found', 404);
            return;
        }
        (0, response_utils_1.sendSuccess)(res, 'User updated successfully', updatedUser);
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to update user', 500);
    }
};
exports.updateUser = updateUser;
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        if (req.user?._id.toString() !== id && req.user?.role !== 'admin') {
            (0, response_utils_1.sendError)(res, 'Unauthorized to delete this user', 403);
            return;
        }
        const user = await User_model_1.User.findByIdAndUpdate(id, { isActive: false }, { new: true });
        if (!user) {
            (0, response_utils_1.sendError)(res, 'User not found', 404);
            return;
        }
        (0, response_utils_1.sendSuccess)(res, 'User deleted successfully');
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to delete user', 500);
    }
};
exports.deleteUser = deleteUser;
const followUser = async (req, res) => {
    try {
        const { id } = req.params;
        const currentUserId = req.user._id;
        if (currentUserId.toString() === id) {
            (0, response_utils_1.sendError)(res, 'Cannot follow yourself', 400);
            return;
        }
        const targetUser = await User_model_1.User.findById(id);
        if (!targetUser || !targetUser.isActive) {
            (0, response_utils_1.sendError)(res, 'User not found', 404);
            return;
        }
        const isFollowing = targetUser.followers.some((f) => f.toString() === currentUserId.toString());
        if (isFollowing) {
            await User_model_1.User.findByIdAndUpdate(id, { $pull: { followers: currentUserId } });
            await User_model_1.User.findByIdAndUpdate(currentUserId, { $pull: { following: id } });
            (0, response_utils_1.sendSuccess)(res, 'Unfollowed successfully');
        }
        else {
            await User_model_1.User.findByIdAndUpdate(id, { $addToSet: { followers: currentUserId } });
            await User_model_1.User.findByIdAndUpdate(currentUserId, { $addToSet: { following: id } });
            await (0, notification_utils_1.createNotification)(targetUser._id, currentUserId, 'follow');
            (0, response_utils_1.sendSuccess)(res, 'Followed successfully');
        }
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to follow/unfollow user', 500);
    }
};
exports.followUser = followUser;
const getUserStats = async (req, res) => {
    try {
        const userId = req.params.id;
        const [totalBlogs, publishedBlogs, draftBlogs, totalViews] = await Promise.all([
            Blog_model_1.Blog.countDocuments({ author: userId }),
            Blog_model_1.Blog.countDocuments({ author: userId, isPublished: true }),
            Blog_model_1.Blog.countDocuments({ author: userId, isPublished: false }),
            Blog_model_1.Blog.aggregate([
                { $match: { author: userId } },
                { $group: { _id: null, total: { $sum: '$views' } } },
            ]),
        ]);
        (0, response_utils_1.sendSuccess)(res, 'Stats retrieved', {
            totalBlogs,
            publishedBlogs,
            draftBlogs,
            totalViews: totalViews[0]?.total || 0,
        });
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to get stats', 500);
    }
};
exports.getUserStats = getUserStats;
//# sourceMappingURL=user.controller.js.map