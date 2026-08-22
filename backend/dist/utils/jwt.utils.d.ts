import { Types } from 'mongoose';
interface TokenPayload {
    id: string;
    role: string;
}
export declare const generateAccessToken: (id: Types.ObjectId, role: string) => string;
export declare const generateRefreshToken: (id: Types.ObjectId, role: string) => string;
export declare const verifyAccessToken: (token: string) => TokenPayload;
export declare const verifyRefreshToken: (token: string) => TokenPayload;
export {};
//# sourceMappingURL=jwt.utils.d.ts.map