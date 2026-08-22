import { Router } from 'express';
import { body } from 'express-validator';
import {
  getBlogs,
  getBlogBySlug,
  createBlog,
  updateBlog,
  deleteBlog,
  getUserBlogs,
  getAdminBlogs,
  getDashboardStats,
  getAdminStats,
} from '../controllers/blog.controller';
import { authenticate, authorize, optionalAuth } from '../middlewares/auth.middleware';
import { upload } from '../middlewares/upload.middleware';
import { validate } from '../middlewares/validate.middleware';

const router = Router();

router.get('/', optionalAuth, getBlogs);
router.get('/dashboard/stats', authenticate, getDashboardStats);
router.get('/admin/all', authenticate, authorize('admin'), getAdminBlogs);
router.get('/admin/stats', authenticate, authorize('admin'), getAdminStats);
router.get('/user/:userId', getUserBlogs);
router.get('/:slug', optionalAuth, getBlogBySlug);

router.post(
  '/',
  authenticate,
  upload.single('coverImage'),
  [
    body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
    body('content').isLength({ min: 50 }).withMessage('Content must be at least 50 characters'),
    body('category').isMongoId().withMessage('Valid category is required'),
  ],
  validate,
  createBlog
);

router.put('/:id', authenticate, upload.single('coverImage'), updateBlog);
router.delete('/:id', authenticate, deleteBlog);

export default router;
