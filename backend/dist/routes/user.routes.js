"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("../controllers/user.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const upload_middleware_1 = require("../middlewares/upload.middleware");
const router = (0, express_1.Router)();
router.get('/', auth_middleware_1.authenticate, (0, auth_middleware_1.authorize)('admin'), user_controller_1.getUsers);
router.get('/:id', user_controller_1.getUserById);
router.get('/:id/stats', auth_middleware_1.authenticate, user_controller_1.getUserStats);
router.put('/:id', auth_middleware_1.authenticate, upload_middleware_1.upload.single('profileImage'), user_controller_1.updateUser);
router.delete('/:id', auth_middleware_1.authenticate, user_controller_1.deleteUser);
router.post('/:id/follow', auth_middleware_1.authenticate, user_controller_1.followUser);
exports.default = router;
//# sourceMappingURL=user.routes.js.map