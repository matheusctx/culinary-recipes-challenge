import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

declare global {
  namespace Express {
    interface Request { usuarioId?: number }
  }
}

export function authMiddleware(request: Request, response: Response, next: NextFunction) {
  const header = request.headers.authorization;
  if (!header) {
    return response.status(401).json({ message: 'Token não informado' });
  }

  const [, token] = header.split(' ');

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret') as any;
    request.usuarioId = Number(payload.sub);
    return next();
  } catch (err) {
    return response.status(401).json({ message: 'Token inválido' });
  }
}
