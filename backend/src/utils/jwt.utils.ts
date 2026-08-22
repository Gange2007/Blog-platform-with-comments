import jwt, { SignOptions } from 'jsonwebtoken';
import { Types } from 'mongoose';

interface TokenPayload {
  id: string;
  role: string;
}

export const generateAccessToken = (id: Types.ObjectId, role: string): string => {
  const options: SignOptions = { expiresIn: (process.env.JWT_EXPIRES_IN || '15m') as SignOptions['expiresIn'] };
  return jwt.sign(
    { id: id.toString(), role },
    process.env.JWT_SECRET as string,
    options
  );
};

export const generateRefreshToken = (id: Types.ObjectId, role: string): string => {
  const options: SignOptions = { expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as SignOptions['expiresIn'] };
  return jwt.sign(
    { id: id.toString(), role },
    process.env.JWT_REFRESH_SECRET as string,
    options
  );
};

export const verifyAccessToken = (token: string): TokenPayload => {
  return jwt.verify(token, process.env.JWT_SECRET as string) as TokenPayload;
};

export const verifyRefreshToken = (token: string): TokenPayload => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET as string) as TokenPayload;
};
