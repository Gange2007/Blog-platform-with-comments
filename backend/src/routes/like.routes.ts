import { Router } from 'express';
import { body } from 'express-validator';
import { toggleBlogLike, toggleCommentLike, removeLike } from '../controllers/like.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';

const router = Router();

router.post(
  '/blog',
  authenticate,
  [body('blogId').isMongoId().withMessage('Valid blog ID is required')],
  validate,
  toggleBlogLike
);

router.post(
  '/comment',
  authenticate,
  [body('commentId').isMongoId().withMessage('Valid comment ID is required')],
  validate,
  toggleCommentLike
);

router.delete('/:id', authenticate, removeLike);

export default router;
