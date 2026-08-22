import mongoose, { Schema } from 'mongoose';
import { ILike } from '../types';

const LikeSchema = new Schema<ILike>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    blog: {
      type: Schema.Types.ObjectId,
      ref: 'Blog',
      default: null,
    },
    comment: {
      type: Schema.Types.ObjectId,
      ref: 'Comment',
      default: null,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Prevent duplicate likes on same blog or comment
LikeSchema.index({ user: 1, blog: 1 }, { unique: true, sparse: true });
LikeSchema.index({ user: 1, comment: 1 }, { unique: true, sparse: true });
LikeSchema.index({ blog: 1 });
LikeSchema.index({ comment: 1 });

export const Like = mongoose.model<ILike>('Like', LikeSchema);
