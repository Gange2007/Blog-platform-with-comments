"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const like_controller_1 = require("../controllers/like.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const router = (0, express_1.Router)();
router.post('/blog', auth_middleware_1.authenticate, [(0, express_validator_1.body)('blogId').isMongoId().withMessage('Valid blog ID is required')], validate_middleware_1.validate, like_controller_1.toggleBlogLike);
router.post('/comment', auth_middleware_1.authenticate, [(0, express_validator_1.body)('commentId').isMongoId().withMessage('Valid comment ID is required')], validate_middleware_1.validate, like_controller_1.toggleCommentLike);
router.delete('/:id', auth_middleware_1.authenticate, like_controller_1.removeLike);
exports.default = router;
//# sourceMappingURL=like.routes.js.map