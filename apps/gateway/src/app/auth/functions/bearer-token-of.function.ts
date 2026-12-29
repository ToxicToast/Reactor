import { UnauthorizedException } from '@nestjs/common';
import type { Nullable } from '@toxictoast/shared-types';
import { KEYCLOAK_TOKEN } from '../constants/index.js';

/** der Token aus "Bearer …"; ohne Header null, ein anderes Format ist ein Fehler */
export const bearerTokenOf = (header: string | undefined): Nullable<string> => {
  if (!header) {
    return null;
  }
  const match = KEYCLOAK_TOKEN.BEARER.exec(header);
  if (!match) {
    throw new UnauthorizedException('malformed authorization header');
  }
  return match[1];
};
