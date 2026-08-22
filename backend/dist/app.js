"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const compression_1 = __importDefault(require("compression"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const express_mongo_sanitize_1 = __importDefault(require("express-mongo-sanitize"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const blog_routes_1 = __importDefault(require("./routes/blog.routes"));
const comment_routes_1 = __importDefault(require("./routes/comment.routes"));
const category_routes_1 = __importDefault(require("./routes/category.routes"));
const bookmark_routes_1 = __importDefault(require("./routes/bookmark.routes"));
const like_routes_1 = __importDefault(require("./routes/like.routes"));
const notification_routes_1 = __importDefault(require("./routes/notification.routes"));
const upload_routes_1 = __importDefault(require("./routes/upload.routes"));
const error_middleware_1 = require("./middlewares/error.middleware");
const notFound_middleware_1 = require("./middlewares/notFound.middleware");
const app = (0, express_1.default)();
app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
const allowedOrigins = [
    'http://localhost:3000',
    'https://blog-platform-with-comments-xbcx.vercel.app',
];
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true);
        }
        const isAllowed = allowedOrigins.includes(origin) ||
            /^https:\/\/blog-platform-with-comments-xbcx-[a-z0-9]+-gange2007s-projects\.vercel\.app$/.test(origin);
        if (isAllowed) {
            callback(null, true);
        }
        else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
const isDevelopment = process.env.NODE_ENV !== 'production';
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: isDevelopment ? 1000 : 100,
    skip: (req) => req.path === '/health',
    message: { success: false, message: 'Too many requests, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
});
const authLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: isDevelopment ? 50 : 10,
    message: { success: false, message: 'Too many authentication attempts, please try again later.' },
});
app.use('/api/', limiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
app.use((0, cookie_parser_1.default)());
app.use((0, compression_1.default)());
app.use((0, express_mongo_sanitize_1.default)());
if (process.env.NODE_ENV === 'development') {
    app.use((0, morgan_1.default)('dev'));
}
else {
    app.use((0, morgan_1.default)('combined'));
}
app.get('/api/health', (_req, res) => {
    res.status(200).json({
        success: true,
        message: 'Blog Platform API is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV,
    });
});
app.use('/api/auth', auth_routes_1.default);
app.use('/api/users', user_routes_1.default);
app.use('/api/blogs', blog_routes_1.default);
app.use('/api/comments', comment_routes_1.default);
app.use('/api/categories', category_routes_1.default);
app.use('/api/bookmarks', bookmark_routes_1.default);
app.use('/api/likes', like_routes_1.default);
app.use('/api/notifications', notification_routes_1.default);
app.use('/api/upload', upload_routes_1.default);
app.use(notFound_middleware_1.notFound);
app.use(error_middleware_1.errorHandler);
exports.default = app;
//# sourceMappingURL=app.js.map