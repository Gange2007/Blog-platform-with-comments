"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const bookmark_controller_1 = require("../controllers/bookmark.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const router = (0, express_1.Router)();
router.get('/', auth_middleware_1.authenticate, bookmark_controller_1.getBookmarks);
router.post('/', auth_middleware_1.authenticate, [(0, express_validator_1.body)('blogId').isMongoId().withMessage('Valid blog ID is required')], validate_middleware_1.validate, bookmark_controller_1.toggleBookmark);
router.delete('/:id', auth_middleware_1.authenticate, bookmark_controller_1.removeBookmark);
exports.default = router;
//# sourceMappingURL=bookmark.routes.js.map