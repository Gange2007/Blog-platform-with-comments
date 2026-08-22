import { Router } from 'express';
import { uploadImage, deleteImage } from '../controllers/upload.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { upload } from '../middlewares/upload.middleware';

const router = Router();

router.post('/', authenticate, upload.single('image'), uploadImage);
router.delete('/', authenticate, deleteImage);

export default router;
