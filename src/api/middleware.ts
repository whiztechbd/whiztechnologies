import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    userId: number;
    role: string;
  };
}

const PRIMARY_SECRET = process.env.JWT_SECRET || 'whiztech-jwt-secret-key-2026';
const KNOWN_SECRETS = [
  PRIMARY_SECRET,
  'whiztech-jwt-secret-key-2026',
  'secret',
  'whiztechtechsecret'
];

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const rawAuthHeader = req.headers['authorization'] || (req.headers as any)['Authorization'];
  let token: string | undefined;

  if (typeof rawAuthHeader === 'string') {
    token = rawAuthHeader.startsWith('Bearer ') ? rawAuthHeader.slice(7).trim() : rawAuthHeader.trim();
  }

  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  let decoded: any = null;
  let verificationError: any = null;

  // Try primary secret first, then known fallback secrets
  for (const secret of KNOWN_SECRETS) {
    try {
      decoded = jwt.verify(token, secret);
      if (decoded) break;
    } catch (err) {
      verificationError = err;
    }
  }

  if (!decoded) {
    console.error('[Auth Middleware Error] Invalid token:', verificationError?.message);
    return res.status(403).json({ error: 'Invalid or expired session token. Please log in again.' });
  }

  req.user = decoded;
  next();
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

