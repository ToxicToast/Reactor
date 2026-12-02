import { INSTAGRAM_INFRASTRUCTURE_MESSAGES } from '../constants/index.js';
import type { MetaErrorBody } from '../data/index.js';
import { MetaGraphError } from '../errors/index.js';

export const metaGraphErrorOf = (
  status: number,
  body: string,
): MetaGraphError => {
  let parsed: MetaErrorBody = {};
  try {
    parsed = JSON.parse(body) as MetaErrorBody;
  } catch {
    parsed = {};
  }
  return new MetaGraphError(
    status,
    parsed.error?.code ?? null,
    parsed.error?.error_subcode ?? null,
    parsed.error?.message ?? INSTAGRAM_INFRASTRUCTURE_MESSAGES.UNKNOWN_ERROR,
  );
};
