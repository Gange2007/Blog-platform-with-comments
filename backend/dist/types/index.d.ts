import { Request } from 'express';
import { Document, Types } from 'mongoose';
export interface IUser extends Document {
    _id: Types.ObjectId;
    name: string;
    email: string;
    password: string;
    profileImage?: string;
    profileImagePublicId?: string;
    bio?: string;
    role: 'user' | 'admin';
    social?: {
        github?: string;
        linkedin?: string;
        website?: string;
    };
    followers: Types.ObjectId[];
    following: Types.ObjectId[];
    isActive: boolean;
    refreshToken?: string;
    createdAt: Date;
    updatedAt: Date;
    comparePassword(candidatePassword: string): Promise<boolean>;
}
export interface IBlog extends Document {
    _id: Types.ObjectId;
    title: string;
    slug: string;
    content: string;
    excerpt?: string;
    coverImage?: string;
    coverImagePublicId?: string;
    category: Types.ObjectId;
    tags: string[];
    author: Types.ObjectId;
    views: number;
    likes: Types.ObjectId[];
    bookmarks: Types.ObjectId[];
    isPublished: boolean;
    publishedAt?: Date;
    readTime?: number;
    createdAt: Date;
    updatedAt: Date;
}
export interface IComment extends Document {
    _id: Types.ObjectId;
    content: string;
    author: Types.ObjectId;
    blog: Types.ObjectId;
    parent?: Types.ObjectId;
    likes: Types.ObjectId[];
    isEdited: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export interface ICategory extends Document {
    _id: Types.ObjectId;
    name: string;
    slug: string;
    description?: string;
    color?: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface IBookmark extends Document {
    _id: Types.ObjectId;
    user: Types.ObjectId;
    blog: Types.ObjectId;
    createdAt: Date;
}
export interface ILike extends Document {
    _id: Types.ObjectId;
    user: Types.ObjectId;
    blog?: Types.ObjectId;
    comment?: Types.ObjectId;
    createdAt: Date;
}
export interface INotification extends Document {
    _id: Types.ObjectId;
    recipient: Types.ObjectId;
    sender: Types.ObjectId;
    type: 'like' | 'comment' | 'reply' | 'follow' | 'blog_published';
    message?: string;
    blog?: Types.ObjectId;
    comment?: Types.ObjectId;
    isRead: boolean;
    createdAt: Date;
}
export interface AuthRequest extends Request {
    user?: IUser;
}
export interface ApiResponse<T = unknown> {
    success: boolean;
    message: string;
    data?: T;
    pagination?: PaginationMeta;
}
export interface PaginationMeta {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}
//# sourceMappingURL=index.d.ts.map