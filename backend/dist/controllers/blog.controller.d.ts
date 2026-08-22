import { Response } from 'express';
import { AuthRequest } from '../types';
export declare const getBlogs: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getBlogBySlug: (req: AuthRequest, res: Response) => Promise<void>;
export declare const createBlog: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateBlog: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteBlog: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getUserBlogs: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAdminBlogs: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getDashboardStats: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getAdminStats: (_req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=blog.controller.d.ts.map