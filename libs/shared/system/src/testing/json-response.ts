import { HTTP_STATUSES } from '@toxictoast/shared-types';

/** Antwort für einen gefälschten fetch in Specs */
export const jsonResponse = (
  body: unknown,
  status: number = HTTP_STATUSES.OK,
): Response => {
  return new Response(JSON.stringify(body), { status });
};
