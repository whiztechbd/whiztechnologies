import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { getJwtSecret } from './jwt.js';

export interface AuthRequest extends Request {
  user?: {
    userId: number;
    role: string;
  };
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const rawAuthHeader = req.headers['authorization'] || (req.headers as any)['Authorization'];
  let token: string | undefined;

  if (typeof rawAuthHeader === 'string') {
    token = rawAuthHeader.startsWith('Bearer ') ? rawAuthHeader.slice(7).trim() : rawAuthHeader.trim();
  }

  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as AuthRequest['user'];
    req.user = decoded;
    next();
  } catch (err: any) {
    console.warn('[Auth Middleware] Session token rejected:', err?.message);
    return res.status(401).json({ error: 'Invalid or expired session token. Please log in again.' });
  }
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authenticated.' });
  }
  
  const role = (req.user.role || '').toLowerCase();
  if (role !== 'admin' && role !== 'super_admin') {
    return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
  }
  
  next();
};

export const optionalAuthenticateToken = (req: AuthRequest, _res: Response, next: NextFunction) => {
  const rawAuthHeader = req.headers['authorization'] || (req.headers as any)['Authorization'];
  let token: string | undefined;

  if (typeof rawAuthHeader === 'string') {
    token = rawAuthHeader.startsWith('Bearer ') ? rawAuthHeader.slice(7).trim() : rawAuthHeader.trim();
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, getJwtSecret()) as AuthRequest['user'];
      req.user = decoded;
    } catch {
      // Ignore invalid token for guest-capable endpoints
    }
  }
  next();
};

