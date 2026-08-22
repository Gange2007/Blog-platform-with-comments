"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const comment_controller_1 = require("../controllers/comment.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const router = (0, express_1.Router)();
router.get('/:blogId', comment_controller_1.getComments);
router.post('/', auth_middleware_1.authenticate, [
    (0, express_validator_1.body)('content').trim().isLength({ min: 1, max: 2000 }).withMessage('Comment must be 1-2000 characters'),
    (0, express_validator_1.body)('blogId').isMongoId().withMessage('Valid blog ID is required'),
], validate_middleware_1.validate, comment_controller_1.createComment);
router.put('/:id', auth_middleware_1.authenticate, [(0, express_validator_1.body)('content').trim().isLength({ min: 1, max: 2000 }).withMessage('Comment must be 1-2000 characters')], validate_middleware_1.validate, comment_controller_1.updateComment);
router.delete('/:id', auth_middleware_1.authenticate, comment_controller_1.deleteComment);
router.post('/:id/like', auth_middleware_1.authenticate, comment_controller_1.toggleCommentLike);
exports.default = router;
//# sourceMappingURL=comment.routes.js.map