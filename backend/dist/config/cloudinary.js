"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cloudinaryConfigured = void 0;
const cloudinary_1 = require("cloudinary");
exports.cloudinaryConfigured = Boolean(process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET &&
    !process.env.CLOUDINARY_CLOUD_NAME.startsWith('your_') &&
    !process.env.CLOUDINARY_API_KEY.startsWith('your_') &&
    !process.env.CLOUDINARY_API_SECRET.startsWith('your_'));
cloudinary_1.v2.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
});
exports.default = cloudinary_1.v2;
//# sourceMappingURL=cloudinary.js.map