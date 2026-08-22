"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteImage = exports.uploadImage = void 0;
const cloudinary_1 = __importDefault(require("../config/cloudinary"));
const response_utils_1 = require("../utils/response.utils");
const uploadImage = async (req, res) => {
    try {
        if (!req.file) {
            (0, response_utils_1.sendError)(res, 'No file provided', 400);
            return;
        }
        const result = await new Promise((resolve, reject) => {
            const stream = cloudinary_1.default.uploader.upload_stream({ folder: 'blog-platform/content' }, (error, result) => {
                if (error || !result)
                    reject(error);
                else
                    resolve(result);
            });
            stream.end(req.file.buffer);
        });
        (0, response_utils_1.sendSuccess)(res, 'Image uploaded', { url: result.secure_url, publicId: result.public_id }, 201);
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to upload image', 500);
    }
};
exports.uploadImage = uploadImage;
const deleteImage = async (req, res) => {
    try {
        const { publicId } = req.body;
        if (!publicId) {
            (0, response_utils_1.sendError)(res, 'Public ID is required', 400);
            return;
        }
        await cloudinary_1.default.uploader.destroy(publicId);
        (0, response_utils_1.sendSuccess)(res, 'Image deleted');
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to delete image', 500);
    }
};
exports.deleteImage = deleteImage;
//# sourceMappingURL=upload.controller.js.map