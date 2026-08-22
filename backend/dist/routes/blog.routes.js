"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const blog_controller_1 = require("../controllers/blog.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const upload_middleware_1 = require("../middlewares/upload.middleware");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const router = (0, express_1.Router)();
router.get('/', auth_middleware_1.optionalAuth, blog_controller_1.getBlogs);
router.get('/dashboard/stats', auth_middleware_1.authenticate, blog_controller_1.getDashboardStats);
router.get('/admin/all', auth_middleware_1.authenticate, (0, auth_middleware_1.authorize)('admin'), blog_controller_1.getAdminBlogs);
router.get('/admin/stats', auth_middleware_1.authenticate, (0, auth_middleware_1.authorize)('admin'), blog_controller_1.getAdminStats);
router.get('/user/:userId', blog_controller_1.getUserBlogs);
router.get('/:slug', auth_middleware_1.optionalAuth, blog_controller_1.getBlogBySlug);
router.post('/', auth_middleware_1.authenticate, upload_middleware_1.upload.single('coverImage'), [
    (0, express_validator_1.body)('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
    (0, express_validator_1.body)('content').isLength({ min: 50 }).withMessage('Content must be at least 50 characters'),
    (0, express_validator_1.body)('category').isMongoId().withMessage('Valid category is required'),
], validate_middleware_1.validate, blog_controller_1.createBlog);
router.put('/:id', auth_middleware_1.authenticate, upload_middleware_1.upload.single('coverImage'), blog_controller_1.updateBlog);
router.delete('/:id', auth_middleware_1.authenticate, blog_controller_1.deleteBlog);
exports.default = router;
//# sourceMappingURL=blog.routes.js.map