import { Request, Response } from 'express';
import { AuthRequest } from '../types';
import { Category } from '../models/Category.model';
import { Blog } from '../models/Blog.model';
import { sendSuccess, sendError } from '../utils/response.utils';

export const getCategories = async (_req: Request, res: Response): Promise<void> => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    sendSuccess(res, 'Categories retrieved', categories);
  } catch {
    sendError(res, 'Failed to get categories', 500);
  }
};

export const getCategoryBySlug = async (req: Request, res: Response): Promise<void> => {
  try {
    const category = await Category.findOne({ slug: req.params.slug });
    if (!category) {
      sendError(res, 'Category not found', 404);
      return;
    }
    const blogCount = await Blog.countDocuments({ category: category._id, isPublished: true });
    sendSuccess(res, 'Category retrieved', { ...category.toJSON(), blogCount });
  } catch {
    sendError(res, 'Failed to get category', 500);
  }
};

export const createCategory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, description, color } = req.body;
    const category = await Category.create({ name, description, color });
    sendSuccess(res, 'Category created', category, 201);
  } catch {
    sendError(res, 'Failed to create category', 500);
  }
};

export const updateCategory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!category) {
      sendError(res, 'Category not found', 404);
      return;
    }
    sendSuccess(res, 'Category updated', category);
  } catch {
    sendError(res, 'Failed to update category', 500);
  }
};

export const deleteCategory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const blogCount = await Blog.countDocuments({ category: req.params.id });
    if (blogCount > 0) {
      sendError(res, `Cannot delete category with ${blogCount} blog(s)`, 400);
      return;
    }
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      sendError(res, 'Category not found', 404);
      return;
    }
    sendSuccess(res, 'Category deleted');
  } catch {
    sendError(res, 'Failed to delete category', 500);
  }
};
