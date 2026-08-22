"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.optionalAuth = exports.authorize = exports.authenticate = void 0;
const jwt_utils_1 = require("../utils/jwt.utils");
const User_model_1 = require("../models/User.model");
const response_utils_1 = require("../utils/response.utils");
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            (0, response_utils_1.sendError)(res, 'Access token is required', 401);
            return;
        }
        const token = authHeader.split(' ')[1];
        const decoded = (0, jwt_utils_1.verifyAccessToken)(token);
        const user = await User_model_1.User.findById(decoded.id).select('-password -refreshToken');
        if (!user || !user.isActive) {
            (0, response_utils_1.sendError)(res, 'User not found or account disabled', 401);
            return;
        }
        req.user = user;
        next();
    }
    catch (error) {
        (0, response_utils_1.sendError)(res, 'Invalid or expired access token', 401);
    }
};
exports.authenticate = authenticate;
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            (0, response_utils_1.sendError)(res, 'Authentication required', 401);
            return;
        }
        if (!roles.includes(req.user.role)) {
            (0, response_utils_1.sendError)(res, 'You do not have permission to perform this action', 403);
            return;
        }
        next();
    };
};
exports.authorize = authorize;
const optionalAuth = async (req, _res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            const decoded = (0, jwt_utils_1.verifyAccessToken)(token);
            const user = await User_model_1.User.findById(decoded.id).select('-password -refreshToken');
            if (user && user.isActive) {
                req.user = user;
            }
        }
    }
    catch {
    }
    next();
};
exports.optionalAuth = optionalAuth;
//# sourceMappingURL=auth.middleware.js.map