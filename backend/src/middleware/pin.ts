import { Request, Response, NextFunction } from 'express';
import { config } from '../config';

// Very simple demo protection for the provider dashboard.
// A real system would use proper staff accounts.
export function requirePin(req: Request, res: Response, next: NextFunction) {
  if (req.get('x-pin') !== config.providerPin) {
    res.status(401).json({ error: 'wrong pin' });
    return;
  }
  next();
}
