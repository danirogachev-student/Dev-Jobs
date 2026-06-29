import { Response, NextFunction } from 'express';
import { AuthRequest, Role } from '../types';
import { verifyToken } from '../utils/jwt';
import { ApiError } from '../utils/ApiError';

/** Verifies the Bearer JWT and attaches { id, role } to req.user. */
export function authenticate(req: AuthRequest, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw ApiError.unauthorized('Missing or invalid Authorization header');
  }
  try {
    const payload = verifyToken(header.slice(7));
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch {
    throw ApiError.unauthorized('Invalid or expired token');
  }
}

/** Restricts a route to one or more roles. Must run after authenticate. */
export function authorize(...roles: Role[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) throw ApiError.unauthorized();
    if (!roles.includes(req.user.role)) {
      throw ApiError.forbidden('You do not have permission to perform this action');
    }
    next();
  };
}
