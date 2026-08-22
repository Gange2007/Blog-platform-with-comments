import { Response } from 'express';
import { PaginationMeta } from '../types';
export declare const sendSuccess: <T>(res: Response, message: string, data?: T, statusCode?: number, pagination?: PaginationMeta) => Response;
export declare const sendError: (res: Response, message: string, statusCode?: number, errors?: unknown) => Response;
export declare const buildPagination: (total: number, page: number, limit: number) => PaginationMeta;
//# sourceMappingURL=response.utils.d.ts.map