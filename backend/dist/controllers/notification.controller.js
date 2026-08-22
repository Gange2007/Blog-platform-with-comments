"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteNotification = exports.markAsRead = exports.getNotifications = void 0;
const Notification_model_1 = require("../models/Notification.model");
const response_utils_1 = require("../utils/response.utils");
const getNotifications = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, parseInt(req.query.limit) || 20);
        const skip = (page - 1) * limit;
        const [notifications, total, unreadCount] = await Promise.all([
            Notification_model_1.Notification.find({ recipient: req.user._id })
                .populate('sender', 'name profileImage')
                .populate('blog', 'title slug')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Notification_model_1.Notification.countDocuments({ recipient: req.user._id }),
            Notification_model_1.Notification.countDocuments({ recipient: req.user._id, isRead: false }),
        ]);
        (0, response_utils_1.sendSuccess)(res, 'Notifications retrieved', { notifications, unreadCount }, 200, (0, response_utils_1.buildPagination)(total, page, limit));
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to get notifications', 500);
    }
};
exports.getNotifications = getNotifications;
const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        if (id === 'all' || req.path.endsWith('/read-all')) {
            await Notification_model_1.Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
            (0, response_utils_1.sendSuccess)(res, 'All notifications marked as read');
        }
        else {
            const notification = await Notification_model_1.Notification.findOneAndUpdate({ _id: id, recipient: req.user._id }, { isRead: true }, { new: true });
            if (!notification) {
                (0, response_utils_1.sendError)(res, 'Notification not found', 404);
                return;
            }
            (0, response_utils_1.sendSuccess)(res, 'Notification marked as read', notification);
        }
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to mark notification as read', 500);
    }
};
exports.markAsRead = markAsRead;
const deleteNotification = async (req, res) => {
    try {
        const notification = await Notification_model_1.Notification.findOneAndDelete({
            _id: req.params.id,
            recipient: req.user._id,
        });
        if (!notification) {
            (0, response_utils_1.sendError)(res, 'Notification not found', 404);
            return;
        }
        (0, response_utils_1.sendSuccess)(res, 'Notification deleted');
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to delete notification', 500);
    }
};
exports.deleteNotification = deleteNotification;
//# sourceMappingURL=notification.controller.js.map