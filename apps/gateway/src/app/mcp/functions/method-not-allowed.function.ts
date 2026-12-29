import { HttpStatus } from '@nestjs/common';
import type { Response } from 'express';

/** zustandslos gibt es keinen Stream zum Öffnen oder Beenden; nur POST */
export const methodNotAllowed = (response: Response): void => {
  response
    .status(HttpStatus.METHOD_NOT_ALLOWED)
    .setHeader('Allow', 'POST')
    .end();
};
