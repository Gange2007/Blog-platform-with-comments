import { Router } from 'express';
import { body } from 'express-validator';
import { toggleBookmark, getBookmarks, removeBookmark } from '../controllers/bookmark.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';

const router = Router();

router.get('/', authenticate, getBookmarks);
router.post(
  '/',
  authenticate,
  [body('blogId').isMongoId().withMessage('Valid blog ID is required')],
  validate,
  toggleBookmark
);
router.delete('/:id', authenticate, removeBookmark);

export default router;
