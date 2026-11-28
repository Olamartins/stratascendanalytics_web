import type { NextFunction, Request, Response } from 'express';
import type { z } from 'zod';
import { HttpError } from './error';

export function validate(schema: z.ZodTypeAny, source: 'body' | 'query' = 'body') {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return next(new HttpError(400, result.error.issues.map((i) => i.message).join('; ')));
    }
    (req as unknown as Record<string, unknown>)[source] = result.data;
    next();
  };
}
