"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteCategory = exports.updateCategory = exports.createCategory = exports.getCategoryBySlug = exports.getCategories = void 0;
const Category_model_1 = require("../models/Category.model");
const Blog_model_1 = require("../models/Blog.model");
const response_utils_1 = require("../utils/response.utils");
const getCategories = async (_req, res) => {
    try {
        const categories = await Category_model_1.Category.find().sort({ name: 1 });
        (0, response_utils_1.sendSuccess)(res, 'Categories retrieved', categories);
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to get categories', 500);
    }
};
exports.getCategories = getCategories;
const getCategoryBySlug = async (req, res) => {
    try {
        const category = await Category_model_1.Category.findOne({ slug: req.params.slug });
        if (!category) {
            (0, response_utils_1.sendError)(res, 'Category not found', 404);
            return;
        }
        const blogCount = await Blog_model_1.Blog.countDocuments({ category: category._id, isPublished: true });
        (0, response_utils_1.sendSuccess)(res, 'Category retrieved', { ...category.toJSON(), blogCount });
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to get category', 500);
    }
};
exports.getCategoryBySlug = getCategoryBySlug;
const createCategory = async (req, res) => {
    try {
        const { name, description, color } = req.body;
        const category = await Category_model_1.Category.create({ name, description, color });
        (0, response_utils_1.sendSuccess)(res, 'Category created', category, 201);
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to create category', 500);
    }
};
exports.createCategory = createCategory;
const updateCategory = async (req, res) => {
    try {
        const category = await Category_model_1.Category.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
        if (!category) {
            (0, response_utils_1.sendError)(res, 'Category not found', 404);
            return;
        }
        (0, response_utils_1.sendSuccess)(res, 'Category updated', category);
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to update category', 500);
    }
};
exports.updateCategory = updateCategory;
const deleteCategory = async (req, res) => {
    try {
        const blogCount = await Blog_model_1.Blog.countDocuments({ category: req.params.id });
        if (blogCount > 0) {
            (0, response_utils_1.sendError)(res, `Cannot delete category with ${blogCount} blog(s)`, 400);
            return;
        }
        const category = await Category_model_1.Category.findByIdAndDelete(req.params.id);
        if (!category) {
            (0, response_utils_1.sendError)(res, 'Category not found', 404);
            return;
        }
        (0, response_utils_1.sendSuccess)(res, 'Category deleted');
    }
    catch {
        (0, response_utils_1.sendError)(res, 'Failed to delete category', 500);
    }
};
exports.deleteCategory = deleteCategory;
//# sourceMappingURL=category.controller.js.map