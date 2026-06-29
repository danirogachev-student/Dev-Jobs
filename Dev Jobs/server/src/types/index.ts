import { Request } from 'express';

export type Role = 'CANDIDATE' | 'EMPLOYER';

export interface AuthUser {
  id: string;
  role: Role;
}

/** Request augmented by the auth middleware with the decoded user. */
export interface AuthRequest extends Request {
  user?: AuthUser;
}

export interface JwtPayload {
  id: string;
  role: Role;
}
