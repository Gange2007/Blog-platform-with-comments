import { Response } from 'express';
import { AuthRequest } from '../types';
import cloudinary from '../config/cloudinary';
import { sendSuccess, sendError } from '../utils/response.utils';

export const uploadImage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      sendError(res, 'No file provided', 400);
      return;
    }

    const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'blog-platform/content' },
        (error, result) => {
          if (error || !result) reject(error);
          else resolve(result as { secure_url: string; public_id: string });
        }
      );
      stream.end(req.file!.buffer);
    });

    sendSuccess(res, 'Image uploaded', { url: result.secure_url, publicId: result.public_id }, 201);
  } catch {
    sendError(res, 'Failed to upload image', 500);
  }
};

export const deleteImage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { publicId } = req.body;
    if (!publicId) {
      sendError(res, 'Public ID is required', 400);
      return;
    }

    await cloudinary.uploader.destroy(publicId);
    sendSuccess(res, 'Image deleted');
  } catch {
    sendError(res, 'Failed to delete image', 500);
  }
};
