"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildPagination = exports.sendError = exports.sendSuccess = void 0;
const sendSuccess = (res, message, data, statusCode = 200, pagination) => {
    const response = { success: true, message };
    if (data !== undefined)
        response.data = data;
    if (pagination)
        response.pagination = pagination;
    return res.status(statusCode).json(response);
};
exports.sendSuccess = sendSuccess;
const sendError = (res, message, statusCode = 400, errors) => {
    return res.status(statusCode).json({
        success: false,
        message,
        ...(errors !== undefined && { errors }),
    });
};
exports.sendError = sendError;
const buildPagination = (total, page, limit) => {
    const totalPages = Math.ceil(total / limit);
    return {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
    };
};
exports.buildPagination = buildPagination;
//# sourceMappingURL=response.utils.js.map