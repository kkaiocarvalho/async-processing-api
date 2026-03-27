import { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';

export function requireApiKey(req: Request, res: Response, next: NextFunction): void {
  const apiKey = req.header('x-api-key');

  if (!apiKey || apiKey !== env.API_KEY) {
    res.status(401).json({
      message: 'API key inválida ou ausente.'
    });
    return;
  }

  next();
}
