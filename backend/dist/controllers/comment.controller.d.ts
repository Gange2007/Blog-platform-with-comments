import { Response } from 'express';
import { AuthRequest } from '../types';
export declare const getComments: (req: AuthRequest, res: Response) => Promise<void>;
export declare const createComment: (req: AuthRequest, res: Response) => Promise<void>;
export declare const updateComment: (req: AuthRequest, res: Response) => Promise<void>;
export declare const deleteComment: (req: AuthRequest, res: Response) => Promise<void>;
export declare const toggleCommentLike: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=comment.controller.d.ts.map