"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMe = exports.refreshToken = exports.logout = exports.login = exports.register = void 0;
const User_model_1 = require("../models/User.model");
const jwt_utils_1 = require("../utils/jwt.utils");
const response_utils_1 = require("../utils/response.utils");
const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
};
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const existingUser = await User_model_1.User.findOne({ email });
        if (existingUser) {
            (0, response_utils_1.sendError)(res, 'Email already registered', 409);
            return;
        }
        const user = await User_model_1.User.create({ name, email, password });
        const accessToken = (0, jwt_utils_1.generateAccessToken)(user._id, user.role);
        const refreshToken = (0, jwt_utils_1.generateRefreshToken)(user._id, user.role);
        user.refreshToken = refreshToken;
        await user.save();
        res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
        (0, response_utils_1.sendSuccess)(res, 'Registration successful', {
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                profileImage: user.profileImage,
                bio: user.bio,
                createdAt: user.createdAt,
            },
            accessToken,
        }, 201);
    }
    catch (error) {
        (0, response_utils_1.sendError)(res, 'Registration failed', 500);
    }
};
exports.register = register;
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User_model_1.User.findOne({ email }).select('+password +refreshToken');
        if (!user || !user.isActive) {
            (0, response_utils_1.sendError)(res, 'Invalid email or password', 401);
            return;
        }
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            (0, response_utils_1.sendError)(res, 'Invalid email or password', 401);
            return;
        }
        const accessToken = (0, jwt_utils_1.generateAccessToken)(user._id, user.role);
        const refreshToken = (0, jwt_utils_1.generateRefreshToken)(user._id, user.role);
        user.refreshToken = refreshToken;
        await user.save();
        res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
        (0, response_utils_1.sendSuccess)(res, 'Login successful', {
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                profileImage: user.profileImage,
                bio: user.bio,
                createdAt: user.createdAt,
            },
            accessToken,
        });
    }
    catch (error) {
        (0, response_utils_1.sendError)(res, 'Login failed', 500);
    }
};
exports.login = login;
const logout = async (req, res) => {
    try {
        if (req.user) {
            await User_model_1.User.findByIdAndUpdate(req.user._id, { refreshToken: '' });
        }
        res.clearCookie('refreshToken');
        (0, response_utils_1.sendSuccess)(res, 'Logged out successfully');
    }
    catch (error) {
        (0, response_utils_1.sendError)(res, 'Logout failed', 500);
    }
};
exports.logout = logout;
const refreshToken = async (req, res) => {
    try {
        const token = req.cookies?.refreshToken || req.body?.refreshToken;
        if (!token) {
            (0, response_utils_1.sendError)(res, 'Refresh token is required', 401);
            return;
        }
        const decoded = (0, jwt_utils_1.verifyRefreshToken)(token);
        const user = await User_model_1.User.findById(decoded.id).select('+refreshToken');
        if (!user || user.refreshToken !== token || !user.isActive) {
            (0, response_utils_1.sendError)(res, 'Invalid refresh token', 401);
            return;
        }
        const accessToken = (0, jwt_utils_1.generateAccessToken)(user._id, user.role);
        const newRefreshToken = (0, jwt_utils_1.generateRefreshToken)(user._id, user.role);
        user.refreshToken = newRefreshToken;
        await user.save();
        res.cookie('refreshToken', newRefreshToken, COOKIE_OPTIONS);
        (0, response_utils_1.sendSuccess)(res, 'Token refreshed', { accessToken });
    }
    catch (error) {
        (0, response_utils_1.sendError)(res, 'Invalid or expired refresh token', 401);
    }
};
exports.refreshToken = refreshToken;
const getMe = async (req, res) => {
    try {
        const user = await User_model_1.User.findById(req.user?._id)
            .select('-password -refreshToken')
            .populate('followers', 'name profileImage')
            .populate('following', 'name profileImage');
        if (!user) {
            (0, response_utils_1.sendError)(res, 'User not found', 404);
            return;
        }
        (0, response_utils_1.sendSuccess)(res, 'User retrieved', user);
    }
    catch (error) {
        (0, response_utils_1.sendError)(res, 'Failed to get user', 500);
    }
};
exports.getMe = getMe;
//# sourceMappingURL=auth.controller.js.map