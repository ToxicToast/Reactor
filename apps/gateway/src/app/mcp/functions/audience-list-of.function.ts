import { stringListOf } from '@toxictoast/shared-kernel';

/** aud ist im JWT ein Text oder eine Liste */
export const audienceListOf = (audience: unknown): Array<string> => {
  if (typeof audience === 'string') {
    return [audience];
  }
  return stringListOf(audience);
};
