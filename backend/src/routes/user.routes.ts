import { Router } from 'express';
import {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  followUser,
  getUserStats,
} from '../controllers/user.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { upload } from '../middlewares/upload.middleware';

const router = Router();

router.get('/', authenticate, authorize('admin'), getUsers);
router.get('/:id', getUserById);
router.get('/:id/stats', authenticate, getUserStats);
router.put('/:id', authenticate, upload.single('profileImage'), updateUser);
router.delete('/:id', authenticate, deleteUser);
router.post('/:id/follow', authenticate, followUser);

export default router;
