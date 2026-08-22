import { Router } from 'express';
import { body } from 'express-validator';
import {
  getComments,
  createComment,
  updateComment,
  deleteComment,
  toggleCommentLike,
} from '../controllers/comment.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';

const router = Router();

router.get('/:blogId', getComments);

router.post(
  '/',
  authenticate,
  [
    body('content').trim().isLength({ min: 1, max: 2000 }).withMessage('Comment must be 1-2000 characters'),
    body('blogId').isMongoId().withMessage('Valid blog ID is required'),
  ],
  validate,
  createComment
);

router.put(
  '/:id',
  authenticate,
  [body('content').trim().isLength({ min: 1, max: 2000 }).withMessage('Comment must be 1-2000 characters')],
  validate,
  updateComment
);

router.delete('/:id', authenticate, deleteComment);
router.post('/:id/like', authenticate, toggleCommentLike);

export default router;
