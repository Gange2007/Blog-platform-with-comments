"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createNotification = void 0;
const Notification_model_1 = require("../models/Notification.model");
const Blog_model_1 = require("../models/Blog.model");
const User_model_1 = require("../models/User.model");
const createNotification = async (recipientId, senderId, type, blogId, commentId, message) => {
    if (recipientId.toString() === senderId.toString())
        return;
    const [recipient, sender, blog] = await Promise.all([
        User_model_1.User.findById(recipientId).select('name'),
        User_model_1.User.findById(senderId).select('name'),
        blogId ? Blog_model_1.Blog.findById(blogId).select('title slug') : null,
    ]);
    if (!recipient || !sender)
        return;
    const generatedMessage = message || (() => {
        switch (type) {
            case 'like': return `${sender.name} liked your article${blog ? ` "${blog.title}"` : ''}`;
            case 'comment': return `${sender.name} commented on your article${blog ? ` "${blog.title}"` : ''}`;
            case 'reply': return `${sender.name} replied to your comment`;
            case 'follow': return `${sender.name} started following you`;
            case 'blog_published': return `${sender.name} published a new article${blog ? `: "${blog.title}"` : ''}`;
        }
    })();
    await Notification_model_1.Notification.findOneAndUpdate({ recipient: recipientId, sender: senderId, type, blog: blogId || null, comment: commentId || null }, {
        $setOnInsert: {
            recipient: recipientId,
            sender: senderId,
            type,
            message: generatedMessage,
            blog: blogId || null,
            comment: commentId || null,
            isRead: false,
        },
    }, { upsert: true, setDefaultsOnInsert: true });
};
exports.createNotification = createNotification;
//# sourceMappingURL=notification.utils.js.map