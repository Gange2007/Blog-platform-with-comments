"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const category_controller_1 = require("../controllers/category.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const router = (0, express_1.Router)();
router.get('/', category_controller_1.getCategories);
router.get('/:slug', category_controller_1.getCategoryBySlug);
router.post('/', auth_middleware_1.authenticate, (0, auth_middleware_1.authorize)('admin'), [(0, express_validator_1.body)('name').trim().isLength({ min: 2, max: 50 }).withMessage('Category name must be 2-50 characters')], validate_middleware_1.validate, category_controller_1.createCategory);
router.put('/:id', auth_middleware_1.authenticate, (0, auth_middleware_1.authorize)('admin'), category_controller_1.updateCategory);
router.delete('/:id', auth_middleware_1.authenticate, (0, auth_middleware_1.authorize)('admin'), category_controller_1.deleteCategory);
exports.default = router;
//# sourceMappingURL=category.routes.js.map